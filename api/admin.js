import { createHmac, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import process from "node:process";

const COOKIE = "tpv_admin";
const SESSION_SECONDS = 12 * 60 * 60;

const MAX_FALHAS_LOGIN = 5;
const JANELA_LOGIN_MS = 15 * 60 * 1000;
// Contador na memória: vale por instância da função, então é só uma primeira barreira.
// O limite firme é a regra de rate limit do Firewall da Vercel.
const falhasDeLogin = new Map();

const ipDe = (req) =>
  req.headers["x-real-ip"] || req.headers["x-forwarded-for"]?.split(",")[0].trim() || "desconhecido";

const registroDeFalhas = (ip) => {
  const registro = falhasDeLogin.get(ip);
  if (registro && Date.now() - registro.inicio < JANELA_LOGIN_MS) return registro;
  falhasDeLogin.delete(ip);
  return null;
};

const loginBloqueado = (ip) => (registroDeFalhas(ip)?.total ?? 0) >= MAX_FALHAS_LOGIN;

const registrarFalhaDeLogin = (ip) => {
  const registro = registroDeFalhas(ip);
  if (registro) registro.total += 1;
  else falhasDeLogin.set(ip, { inicio: Date.now(), total: 1 });

  if (falhasDeLogin.size > 500) {
    for (const chave of falhasDeLogin.keys()) registroDeFalhas(chave);
  }
};

const config = () => ({
  password: process.env.ADMIN_PASSWORD,
  secret: process.env.ADMIN_SESSION_SECRET,
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseKey: process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY,
});

const sign = (value, secret) => createHmac("sha256", secret).update(value).digest("base64url");

const makeSession = (secret) => {
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
};

const validSession = (req, secret) => {
  const cookie = req.headers.cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE}=`));
  if (!cookie) return false;

  let token;
  try {
    token = decodeURIComponent(cookie.slice(COOKIE.length + 1));
  } catch {
    return false;
  }
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  const expected = sign(payload, secret);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) return false;

  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
};

const sameOrigin = (req) => {
  const origin = req.headers.origin;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
};

const supabaseRequest = async (configValue, path, options = {}) => {
  const response = await fetch(`${configValue.supabaseUrl.replace(/\/$/, "")}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: configValue.supabaseKey,
      ...(!configValue.supabaseKey.startsWith("sb_secret_")
        ? { Authorization: `Bearer ${configValue.supabaseKey}` }
        : {}),
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Supabase respondeu ${response.status}: ${error.slice(0, 300)}`);
  }
  return response.status === 204 ? null : response.json();
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Vary", "Origin, Cookie");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Método não permitido." });
  }
  if (!sameOrigin(req)) return res.status(403).json({ error: "Origem não permitida." });

  const settings = config();
  const action = req.query.action;
  if (!settings.password || settings.password.length < 16 || !settings.secret || settings.secret.length < 32) {
    return res.status(503).json({ error: "Autenticação administrativa não configurada com credenciais fortes." });
  }

  if (action === "login") {
    const ip = ipDe(req);
    if (loginBloqueado(ip)) {
      res.setHeader("Retry-After", String(JANELA_LOGIN_MS / 1000));
      return res.status(429).json({ error: "Muitas tentativas. Aguarde alguns minutos." });
    }

    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const supplied = Buffer.from(password);
    const expected = Buffer.from(settings.password);
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      registrarFalhaDeLogin(ip);
      return res.status(401).json({ error: "Senha incorreta." });
    }
    falhasDeLogin.delete(ip);
    res.setHeader("Set-Cookie", `${COOKIE}=${encodeURIComponent(makeSession(settings.secret))}; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=${SESSION_SECONDS}`);
    return res.status(200).json({ authenticated: true });
  }

  if (action === "logout") {
    res.setHeader("Set-Cookie", `${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=0`);
    return res.status(200).json({ authenticated: false });
  }

  if (!validSession(req, settings.secret)) return res.status(401).json({ error: "Sessão administrativa expirada." });
  if (action === "session") return res.status(200).json({ authenticated: true });

  if (action === "genius") {
    const token = process.env.GENIUS_ACCESS_TOKEN;
    const query = typeof req.body?.query === "string" ? req.body.query.trim() : "";
    if (!token) return res.status(503).json({ error: "Configure GENIUS_ACCESS_TOKEN na Vercel." });
    if (!query || query.length > 200) return res.status(400).json({ error: "Busca inválida." });

    try {
      const response = await fetch(`https://api.genius.com/search?q=${encodeURIComponent(query)}`, {
        headers: { Authorization: `Bearer ${token}` },
        redirect: "manual",
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error(`Genius respondeu ${response.status}`);

      const resultado = (await response.json()).response?.hits?.[0]?.result;
      return res.status(200).json({
        hit: resultado
          ? {
              titulo: resultado.title,
              artista: resultado.primary_artist?.name,
              url: resultado.url,
              imagem: resultado.song_art_image_url,
              compositores: resultado.primary_artist?.name || "Desconhecido",
            }
          : null,
      });
    } catch (error) {
      console.error("Falha ao consultar o Genius:", error);
      return res.status(502).json({ error: "Não foi possível consultar o Genius." });
    }
  }

  if (!settings.supabaseUrl || !settings.supabaseKey) {
    return res.status(503).json({ error: "Configure SUPABASE_URL e SUPABASE_SECRET_KEY na Vercel." });
  }

  try {
    const { id, status, motivo } = req.body || {};
    if (action === "list") {
      if (!["pendente", "aprovado", "rejeitado"].includes(status)) return res.status(400).json({ error: "Status inválido." });
      const data = await supabaseRequest(settings, `cifras?select=*&status=eq.${status}&order=data_criacao.desc`);
      return res.status(200).json(data.map((row) => ({
        ...row,
        dataCriacao: row.data_criacao,
        dataAprovacao: row.data_aprovacao,
        dataRejeicao: row.data_rejeicao,
        motivoRejeicao: row.motivo_rejeicao,
      })));
    }
    if (typeof id !== "string" || !id || id.length > 200) return res.status(400).json({ error: "ID inválido." });

    if (action === "approve") {
      await supabaseRequest(settings, `cifras?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status: "aprovado", data_aprovacao: new Date().toISOString() }), headers: { Prefer: "return=minimal" } });
    } else if (action === "reject") {
      if (typeof motivo !== "string" || !motivo.trim() || motivo.length > 1000) return res.status(400).json({ error: "Informe um motivo válido." });
      await supabaseRequest(settings, `cifras?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status: "rejeitado", motivo_rejeicao: motivo.trim(), data_rejeicao: new Date().toISOString() }), headers: { Prefer: "return=minimal" } });
    } else if (action === "delete") {
      await supabaseRequest(settings, `cifras?id=eq.${encodeURIComponent(id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    } else {
      return res.status(400).json({ error: "Ação inválida." });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Falha na API administrativa:", error);
    return res.status(502).json({ error: "Não foi possível concluir a operação administrativa." });
  }
}
