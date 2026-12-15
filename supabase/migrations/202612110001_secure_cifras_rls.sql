-- Secure the public access policies for the cifras table.
-- Administrative reads and writes are performed by /api/admin using the
-- Supabase service role key, which must remain on the Vercel server.

ALTER TABLE public.cifras ENABLE ROW LEVEL SECURITY;

-- Remove every existing policy on this table, including older permissive
-- policies whose names may differ from the current documentation.
DO $$
DECLARE
  politica RECORD;
BEGIN
  FOR politica IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'cifras'
  LOOP
    EXECUTE format('DROP POLICY %I ON public.cifras', politica.policyname);
  END LOOP;
END;
$$;

-- Public visitors can read only approved songs.
CREATE POLICY "Cifras aprovadas são públicas"
  ON public.cifras
  FOR SELECT
  USING (status = 'aprovado');

-- Public submissions can create pending rows only.
CREATE POLICY "Todos podem enviar cifras"
  ON public.cifras
  FOR INSERT
  WITH CHECK (status = 'pendente');

-- No public UPDATE or DELETE policies are created. Admin access uses the
-- service role only inside the authenticated Vercel function.

CREATE INDEX IF NOT EXISTS idx_cifras_status ON public.cifras(status);
CREATE INDEX IF NOT EXISTS idx_cifras_data ON public.cifras(data_criacao DESC);
