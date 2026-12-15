import { useEffect, useState } from "react";
import { pedirAdmin as pedir } from "../services/adminApi";

export default function AdminGate({ children }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    pedir("session")
      .then(() => setAuthenticated(true))
      .catch(() => setAuthenticated(false))
      .finally(() => setChecking(false));
  }, []);

  const login = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await pedir("login", { password });
      setPassword("");
      setAuthenticated(true);
    } catch (err) {
      setError(err.message);
    }
  };

  if (checking) return <p className="p-8 text-center text-suave">Verificando acesso…</p>;

  if (!authenticated) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-md items-center px-4 py-12">
        <form onSubmit={login} className="w-full space-y-4 rounded-xl border border-linha bg-fundo p-6">
          <h1 className="text-2xl font-bold">Acesso administrativo</h1>
          <label className="block space-y-2 font-semibold" htmlFor="admin-password">
            Senha
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-linha bg-fundo px-3 py-2 font-normal text-texto"
            />
          </label>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button type="submit" className="w-full rounded-lg bg-brand-blue px-4 py-2 font-semibold text-white">Entrar</button>
          {error.includes("não configurada") && (
            <p className="text-sm text-suave">Configure ADMIN_PASSWORD (mínimo de 16 caracteres) e ADMIN_SESSION_SECRET (mínimo de 32 caracteres) nas variáveis de ambiente da Vercel.</p>
          )}
        </form>
      </main>
    );
  }

  return (
    <>
      <div className="mx-auto flex max-w-6xl justify-end px-4 pt-4">
        <button
          type="button"
          onClick={async () => {
            await pedir("logout").catch(() => {});
            setAuthenticated(false);
          }}
          className="rounded-lg border border-linha px-3 py-1.5 text-sm hover:bg-faixa"
        >
          Sair da administração
        </button>
      </div>
      {children}
    </>
  );
}
