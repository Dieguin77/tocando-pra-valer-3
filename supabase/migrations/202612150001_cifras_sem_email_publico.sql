-- RLS filtra linhas, não colunas. Sem este ajuste, quem tem a chave anon (que
-- está no JavaScript do site) leria musico_email de todas as cifras aprovadas.
-- Pode ser executado mais de uma vez.

REVOKE ALL ON public.cifras FROM anon, authenticated;

-- Visitantes enviam cifras (a política de INSERT só aceita status 'pendente').
GRANT INSERT ON public.cifras TO anon;

-- Visitantes leem apenas as colunas públicas das cifras aprovadas.
GRANT SELECT (
  id, titulo, artista, compositor, tom, dificuldade, cifra, comentarios,
  data_criacao, status, data_aprovacao
) ON public.cifras TO anon;

-- A função /api/admin usa a chave secreta (papel service_role). Ele ignora o RLS,
-- mas precisa de privilégio na tabela, que projetos com a Data API restrita não
-- concedem às tabelas novas.
GRANT ALL ON public.cifras TO service_role;
