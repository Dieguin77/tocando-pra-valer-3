/**
 * 🎸 Serviço de Gerenciamento de Cifras
 * 
 * Este serviço gerencia o envio, aprovação e rejeição de cifras usando
 * múltiplas opções de backend. Escolha a que melhor se adapta às suas necessidades.
 * 
 * OPÇÕES DE BACKEND:
 * 
 * 1. FORMSPREE (Recomendado - Mais simples)
 *    - Crie conta em: https://formspree.io
 *    - Crie um form e pegue o endpoint ID
 *    - Configure: VITE_FORMSPREE_ENDPOINT_ID
 * 
 * 2. GOOGLE SHEETS (Gratuito e visual)
 *    - Use Google Apps Script como API
 *    - Configure: VITE_GOOGLE_SHEETS_WEBAPP_URL
 * 
 * 3. SUPABASE (Database completo)
 *    - Crie projeto em: https://supabase.com
 *    - Configure: VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
 * 
 * 4. localStorage (Fallback - apenas desenvolvimento)
 *    - Usado automaticamente se nenhum backend configurado
 */

import { pedirAdmin } from './adminApi';

// =============================================================================
// CONFIGURAÇÃO DE BACKENDS
// =============================================================================

const BACKENDS = {
  FORMSPREE: 'formspree',
  GOOGLE_SHEETS: 'google_sheets',
  SUPABASE: 'supabase',
  LOCAL: 'localStorage',
};

// Detectar qual backend usar baseado nas variáveis de ambiente
const detectBackend = () => {
  if (import.meta.env.VITE_FORMSPREE_ENDPOINT_ID) return BACKENDS.FORMSPREE;
  if (import.meta.env.VITE_GOOGLE_SHEETS_WEBAPP_URL) return BACKENDS.GOOGLE_SHEETS;
  if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY) return BACKENDS.SUPABASE;
  return BACKENDS.LOCAL;
};

const ACTIVE_BACKEND = detectBackend();

console.log(`🎸 CifrasService inicializado com backend: ${ACTIVE_BACKEND}`);

// =============================================================================
// 1. FORMSPREE - Backend mais simples (gratuito até 50 submissões/mês)
// =============================================================================

const formspreeSubmit = async (cifra) => {
  const endpoint = `https://formspree.io/f/${import.meta.env.VITE_FORMSPREE_ENDPOINT_ID}`;
  
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({
      _subject: `🎵 Nova Cifra: ${cifra.titulo} - ${cifra.artista}`,
      id: cifra.id,
      titulo: cifra.titulo,
      artista: cifra.artista,
      compositor: cifra.compositor || 'Não informado',
      tom: cifra.tom,
      dificuldade: cifra.dificuldade,
      cifra: cifra.cifra,
      comentarios: cifra.comentarios || '',
      dataCriacao: cifra.dataCriacao,
      status: 'pendente',
    }),
  });

  if (!response.ok) {
    throw new Error('Falha ao enviar para Formspree');
  }

  return await response.json();
};

// =============================================================================
// 2. GOOGLE SHEETS - Usar planilha como banco de dados
// =============================================================================

/**
 * Para usar Google Sheets:
 * 
 * 1. Crie uma planilha no Google Sheets com as colunas:
 *    ID | Titulo | Artista | Compositor | Tom | Dificuldade | Cifra | Comentarios | DataCriacao | Status
 * 
 * 2. Vá em Extensões > Apps Script e cole o código:
 * 
 * function doPost(e) {
 *   const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
 *   const data = JSON.parse(e.postData.contents);
 *   
 *   sheet.appendRow([
 *     data.id,
 *     data.titulo,
 *     data.artista,
 *     data.compositor,
 *     data.tom,
 *     data.dificuldade,
 *     data.cifra,
 *     data.comentarios,
 *     data.dataCriacao,
 *     data.status
 *   ]);
 *   
 *   return ContentService.createTextOutput(JSON.stringify({success: true}))
 *     .setMimeType(ContentService.MimeType.JSON);
 * }
 * 
 * function doGet(e) {
 *   const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
 *   const data = sheet.getDataRange().getValues();
 *   const headers = data[0];
 *   const rows = data.slice(1);
 *   
 *   const result = rows.map(row => {
 *     const obj = {};
 *     headers.forEach((header, i) => obj[header.toLowerCase()] = row[i]);
 *     return obj;
 *   });
 *   
 *   return ContentService.createTextOutput(JSON.stringify(result))
 *     .setMimeType(ContentService.MimeType.JSON);
 * }
 * 
 * 3. Implante como Web App (Executar como: Eu, Acesso: Qualquer pessoa)
 * 4. Copie a URL e configure em VITE_GOOGLE_SHEETS_WEBAPP_URL
 */

const googleSheetsSubmit = async (cifra) => {
  const webappUrl = import.meta.env.VITE_GOOGLE_SHEETS_WEBAPP_URL;
  
  const response = await fetch(webappUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      id: cifra.id,
      titulo: cifra.titulo,
      artista: cifra.artista,
      compositor: cifra.compositor || '',
      tom: cifra.tom,
      dificuldade: cifra.dificuldade,
      cifra: cifra.cifra,
      comentarios: cifra.comentarios || '',
      dataCriacao: cifra.dataCriacao,
      status: 'pendente',
    }),
  });

  if (!response.ok) {
    throw new Error('Falha ao enviar para Google Sheets');
  }

  return await response.json();
};

// =============================================================================
// 3. SUPABASE - Database completo com realtime
// =============================================================================

/**
 * Para usar Supabase:
 * 
 * 1. Crie um projeto em https://supabase.com
 * 
 * 2. Execute o SQL para criar a tabela:
 * 
 * CREATE TABLE cifras (
 *   id TEXT PRIMARY KEY,
 *   titulo TEXT NOT NULL,
 *   artista TEXT NOT NULL,
 *   compositor TEXT,
 *   tom TEXT NOT NULL,
 *   dificuldade TEXT NOT NULL,
 *   cifra TEXT NOT NULL,
 *   comentarios TEXT,
 *   data_criacao TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
 *   status TEXT DEFAULT 'pendente',
 *   data_aprovacao TIMESTAMP WITH TIME ZONE,
 *   motivo_rejeicao TEXT,
 *   data_rejeicao TIMESTAMP WITH TIME ZONE,
 *   musico_email TEXT
 * );
 * 
 * -- Habilitar RLS (Row Level Security)
 * ALTER TABLE cifras ENABLE ROW LEVEL SECURITY;
 * 
 * DO $$ DECLARE politica RECORD; BEGIN
 *   FOR politica IN SELECT policyname FROM pg_policies
 *     WHERE schemaname = 'public' AND tablename = 'cifras'
 *   LOOP EXECUTE format('DROP POLICY %I ON public.cifras', politica.policyname); END LOOP;
 * END $$;
 * CREATE POLICY "Cifras aprovadas são públicas" ON cifras
 *   FOR SELECT USING (status = 'aprovado');
 * CREATE POLICY "Todos podem enviar cifras" ON cifras
 *   FOR INSERT WITH CHECK (status = 'pendente');
 * REVOKE ALL ON public.cifras FROM anon, authenticated;
 * GRANT INSERT ON public.cifras TO anon;
 * GRANT SELECT (id, titulo, artista, compositor, tom, dificuldade, cifra,
 *   comentarios, data_criacao, status, data_aprovacao) ON public.cifras TO anon;
 * GRANT ALL ON public.cifras TO service_role;
 *
 * 3. Pegue a URL e anon key em Settings > API
 * 4. Configure em VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
 */

// Chaves sb_publishable_ não são JWT: vão só no cabeçalho apikey
const cabecalhosSupabase = (key) => (key.startsWith('sb_') ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` });

const supabaseClient = () => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  
  return {
    from: (table) => ({
      insert: async (data) => {
        const response = await fetch(`${url}/rest/v1/${table}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...cabecalhosSupabase(key),
            'Prefer': 'return=minimal',
          },
          body: JSON.stringify(data),
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || 'Erro no Supabase');
        }
        
        return { data: null, error: null };
      },
    }),
  };
};

const supabaseSubmit = async (cifra) => {
  const client = supabaseClient();
  
  const { error } = await client.from('cifras').insert({
    id: cifra.id,
    titulo: cifra.titulo,
    artista: cifra.artista,
    compositor: cifra.compositor || null,
    tom: cifra.tom,
    dificuldade: cifra.dificuldade,
    cifra: cifra.cifra,
    comentarios: cifra.comentarios || null,
    data_criacao: cifra.dataCriacao,
    status: 'pendente',
    musico_email: cifra.musicoEmail || null,
  });

  if (error) throw error;
  
  return { success: true };
};

// O papel anon não pode ler musico_email: pedir "*" seria recusado, então as colunas vão por extenso
const COLUNAS_PUBLICAS = 'id,titulo,artista,compositor,tom,dificuldade,cifra,comentarios,data_criacao,status,data_aprovacao';

const supabaseAprovadas = async () => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

  const response = await fetch(
    `${url}/rest/v1/cifras?select=${COLUNAS_PUBLICAS}&status=eq.aprovado&order=data_aprovacao.desc.nullslast&limit=500`,
    { headers: cabecalhosSupabase(key) }
  );
  if (!response.ok) throw new Error(`Supabase respondeu ${response.status}`);

  return response.json();
};

// =============================================================================
// 4. LOCALSTORAGE - Fallback para desenvolvimento
// =============================================================================

const localStorageSubmit = async (cifra) => {
  const pendentes = JSON.parse(localStorage.getItem('cifrasPendentes') || '[]');
  pendentes.push({
    ...cifra,
    status: 'pendente',
  });
  localStorage.setItem('cifrasPendentes', JSON.stringify(pendentes));
  
  return { success: true };
};

const localStorageGet = (status = null) => {
  if (!status) {
    const pendentes = JSON.parse(localStorage.getItem('cifrasPendentes') || '[]');
    const aprovadas = JSON.parse(localStorage.getItem('cifrasAprovadas') || '[]');
    const rejeitadas = JSON.parse(localStorage.getItem('cifrasRejeitadas') || '[]');
    return [...pendentes, ...aprovadas, ...rejeitadas];
  }

  switch (status) {
    case 'pendente':
      return JSON.parse(localStorage.getItem('cifrasPendentes') || '[]');
    case 'aprovado':
      return JSON.parse(localStorage.getItem('cifrasAprovadas') || '[]');
    case 'rejeitado':
      return JSON.parse(localStorage.getItem('cifrasRejeitadas') || '[]');
    default:
      return [];
  }
};

// =============================================================================
// API PÚBLICA DO SERVIÇO
// =============================================================================

/**
 * Enviar nova cifra
 * @param {Object} cifraData - Dados da cifra
 * @returns {Promise<Object>} - Resultado do envio
 */
export const enviarCifra = async (cifraData) => {
  const cifra = {
    id: `cifra_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    ...cifraData,
    dataCriacao: new Date().toISOString(),
    status: 'pendente',
  };

  try {
    switch (ACTIVE_BACKEND) {
      case BACKENDS.FORMSPREE:
        await formspreeSubmit(cifra);
        // Também salva localmente para exibir na admin (Formspree não tem GET)
        await localStorageSubmit(cifra);
        break;
      
      case BACKENDS.GOOGLE_SHEETS:
        await googleSheetsSubmit(cifra);
        break;
      
      case BACKENDS.SUPABASE:
        await supabaseSubmit(cifra);
        break;
      
      default:
        await localStorageSubmit(cifra);
    }

    console.log(`✅ Cifra enviada via ${ACTIVE_BACKEND}:`, cifra.titulo);
    
    return {
      success: true,
      cifra,
      message: 'Cifra enviada com sucesso! Aguarde a revisão.',
    };
  } catch (error) {
    console.error(`❌ Erro ao enviar cifra via ${ACTIVE_BACKEND}:`, error);
    throw error;
  }
};

/**
 * Buscar cifras por status
 * @param {string} status - 'pendente', 'aprovado', 'rejeitado' ou null para todas
 * @returns {Promise<Array>} - Lista de cifras
 */
export const buscarCifras = async (status = null) => {
  if (!status) throw new Error('Informe o status das cifras.');
  return pedirAdmin('list', { status });
};

/**
 * Aprovar cifra
 * @param {string} id - ID da cifra
 * @returns {Promise<Object>} - Resultado
 */
export const aprovarCifra = async (id) => {
  return pedirAdmin('approve', { id });
};

/**
 * Rejeitar cifra
 * @param {string} id - ID da cifra
 * @param {string} motivo - Motivo da rejeição
 * @returns {Promise<Object>} - Resultado
 */
export const rejeitarCifra = async (id, motivo) => {
  return pedirAdmin('reject', { id, motivo });
};

/**
 * Deletar cifra
 * @param {string} id - ID da cifra
 * @param {string} tipo - 'aprovado' ou 'rejeitado'
 * @returns {Promise<Object>} - Resultado
 */
export const deletarCifra = async (id, tipo) => {
  return pedirAdmin('delete', { id, tipo });
};

/**
 * Obter informações do backend ativo
 * @returns {Object} - Info do backend
 */
export const getBackendInfo = () => ({
  backend: ACTIVE_BACKEND,
  isConfigured: ACTIVE_BACKEND !== BACKENDS.LOCAL,
  features: {
    sync: ACTIVE_BACKEND === BACKENDS.SUPABASE || ACTIVE_BACKEND === BACKENDS.GOOGLE_SHEETS,
    realtime: false,
    email: ACTIVE_BACKEND === BACKENDS.FORMSPREE,
  },
});

// Exportar constantes úteis
export { BACKENDS, ACTIVE_BACKEND };

/**
 * Retorna cifras aprovadas normalizadas para o formato de musicas.jsx.
 * Permite que Songs.jsx e Song.jsx exibam cifras da comunidade ao lado das fixas.
 */
const normalizarCifra = (c) => ({
  id: c.id,
  titulo: c.titulo,
  artista: c.artista,
  compositores: c.compositor || '',
  tom: c.tom,
  letra: c.cifra,
  dificuldade: c.dificuldade,
  imagem: null,
});

export const getCifrasPublicadas = () => localStorageGet('aprovado').map(normalizarCifra);

let aprovadasDoBanco = null;

/**
 * Cifras aprovadas para o site. Com Supabase vêm do banco (uma busca por visita);
 * sem ele, do navegador. Falha na busca devolve lista vazia, e as fixas continuam.
 */
export const buscarCifrasPublicadas = () => {
  if (ACTIVE_BACKEND !== BACKENDS.SUPABASE) return Promise.resolve(getCifrasPublicadas());

  if (!aprovadasDoBanco) {
    aprovadasDoBanco = supabaseAprovadas()
      .then((linhas) => linhas.map(normalizarCifra))
      .catch((error) => {
        console.error('Erro ao buscar cifras aprovadas:', error);
        aprovadasDoBanco = null;
        return [];
      });
  }
  return aprovadasDoBanco;
};
