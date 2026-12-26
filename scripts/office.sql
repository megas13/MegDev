CREATE TABLE IF NOT EXISTS public.meg_office (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 kind text NOT NULL,
 project uuid REFERENCES public.projects(id) ON DELETE CASCADE,
 data jsonb NOT NULL,
 stamp timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS meg_office_search ON public.meg_office(kind,project,stamp);
CREATE UNIQUE INDEX IF NOT EXISTS meg_office_slot ON public.meg_office((data->>'slot')) WHERE kind='booking' AND data->>'status'<>'İptal';
CREATE UNIQUE INDEX IF NOT EXISTS meg_office_keys ON public.meg_office(kind,(data->>'key')) WHERE data ? 'key';
CREATE TABLE IF NOT EXISTS public.meg_attachments (
 id uuid PRIMARY KEY REFERENCES public.meg_office(id) ON DELETE CASCADE,
 content bytea NOT NULL
);
REVOKE ALL ON public.meg_office, public.meg_attachments FROM PUBLIC;
