-- ============================================================================
-- V.E.R.A. (Ordem Paranormal RPG) — Correção completa de Schema, GRANTS, RLS
-- e Políticas de Storage no Supabase (100% Idempotente)
--
-- Como usar:
--   1. Abra o Supabase Dashboard -> SQL Editor -> New query
--   2. Cole todo este script e clique em RUN
-- ============================================================================

-- 1. PERMISSÕES DE SCHEMA E TABELAS (evita 403 Forbidden no PostgREST)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO authenticated;

-- 2. CRIAÇÃO IDEMPOTENTE DAS TABELAS E COLUNAS EM FALTA

-- 2.1 Tabela `public.agents`
CREATE TABLE IF NOT EXISTS public.agents (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Agente sem nome',
  class_name text,
  nex integer DEFAULT 5,
  avatar_url text,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS name text NOT NULL DEFAULT 'Agente sem nome';
ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS class_name text;
ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS nex integer DEFAULT 5;
ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS avatar_url text;
ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS data jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_agents_user_id_updated_at
  ON public.agents (user_id, updated_at DESC);

-- 2.2 Tabela `public.campaigns`
CREATE TABLE IF NOT EXISTS public.campaigns (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Campanha sem nome',
  description text DEFAULT '',
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.campaigns ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.campaigns ADD COLUMN IF NOT EXISTS name text NOT NULL DEFAULT 'Campanha sem nome';
ALTER TABLE public.campaigns ADD COLUMN IF NOT EXISTS description text DEFAULT '';
ALTER TABLE public.campaigns ADD COLUMN IF NOT EXISTS data jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.campaigns ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.campaigns ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_campaigns_user_id_updated_at
  ON public.campaigns (user_id, updated_at DESC);

-- 2.3 Tabela `public.homebrews`
CREATE TABLE IF NOT EXISTS public.homebrews (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  name text NOT NULL DEFAULT '',
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.homebrews ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.homebrews ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'item';
ALTER TABLE public.homebrews ADD COLUMN IF NOT EXISTS name text NOT NULL DEFAULT '';
ALTER TABLE public.homebrews ADD COLUMN IF NOT EXISTS data jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.homebrews ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.homebrews ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_homebrews_user_id_updated_at
  ON public.homebrews (user_id, updated_at DESC);

-- 2.4 Tabela `public.profiles` (opcional, alinhada a `auth.uid() = id`)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

-- Re-aplica GRANTS após garantir que todas as tabelas existem
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agents, public.campaigns, public.homebrews, public.profiles TO authenticated;

-- 3. ROW LEVEL SECURITY (RLS) — Isolamento estrito por utilizador

-- 3.1 `public.agents`
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "agents_select_own" ON public.agents;
DROP POLICY IF EXISTS "agents_insert_own" ON public.agents;
DROP POLICY IF EXISTS "agents_update_own" ON public.agents;
DROP POLICY IF EXISTS "agents_delete_own" ON public.agents;

CREATE POLICY "agents_select_own"
  ON public.agents FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "agents_insert_own"
  ON public.agents FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "agents_update_own"
  ON public.agents FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "agents_delete_own"
  ON public.agents FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- 3.2 `public.campaigns`
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "campaigns_select_own" ON public.campaigns;
DROP POLICY IF EXISTS "campaigns_insert_own" ON public.campaigns;
DROP POLICY IF EXISTS "campaigns_update_own" ON public.campaigns;
DROP POLICY IF EXISTS "campaigns_delete_own" ON public.campaigns;

CREATE POLICY "campaigns_select_own"
  ON public.campaigns FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "campaigns_insert_own"
  ON public.campaigns FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "campaigns_update_own"
  ON public.campaigns FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "campaigns_delete_own"
  ON public.campaigns FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- 3.3 `public.homebrews`
ALTER TABLE public.homebrews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "homebrews_select_own" ON public.homebrews;
DROP POLICY IF EXISTS "homebrews_insert_own" ON public.homebrews;
DROP POLICY IF EXISTS "homebrews_update_own" ON public.homebrews;
DROP POLICY IF EXISTS "homebrews_delete_own" ON public.homebrews;

CREATE POLICY "homebrews_select_own"
  ON public.homebrews FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "homebrews_insert_own"
  ON public.homebrews FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "homebrews_update_own"
  ON public.homebrews FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "homebrews_delete_own"
  ON public.homebrews FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- 3.4 `public.profiles` (`id = auth.uid()`)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;

CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_delete_own"
  ON public.profiles FOR DELETE TO authenticated
  USING (auth.uid() = id);

-- 4. STORAGE BUCKET `vera-assets` (avatars, aliados, handouts e campanhas)
INSERT INTO storage.buckets (id, name, public)
VALUES ('vera-assets', 'vera-assets', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "vera_assets_public_read" ON storage.objects;
DROP POLICY IF EXISTS "vera_assets_auth_insert" ON storage.objects;
DROP POLICY IF EXISTS "vera_assets_auth_update" ON storage.objects;
DROP POLICY IF EXISTS "vera_assets_auth_delete" ON storage.objects;

CREATE POLICY "vera_assets_public_read"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'vera-assets');

CREATE POLICY "vera_assets_auth_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'vera-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "vera_assets_auth_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'vera-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'vera-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "vera_assets_auth_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'vera-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 5. Recarrega o cache do schema no PostgREST
NOTIFY pgrst, 'reload schema';
