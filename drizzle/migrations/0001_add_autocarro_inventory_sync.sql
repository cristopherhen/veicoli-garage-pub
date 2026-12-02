ALTER TABLE public.vehicles
  ADD COLUMN source text NOT NULL DEFAULT 'manual',
  ADD COLUMN external_id text,
  ADD COLUMN source_url text,
  ADD COLUMN source_synced_at timestamp with time zone;

CREATE UNIQUE INDEX vehicles_source_external_id_unique
  ON public.vehicles (source, external_id)
  WHERE external_id IS NOT NULL;

CREATE INDEX vehicles_source_idx ON public.vehicles (source);

CREATE TABLE public.vehicle_sync_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL DEFAULT 'autocarro',
  status text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'success', 'error')),
  trigger_type text NOT NULL CHECK (trigger_type IN ('manual', 'schedule')),
  started_at timestamp with time zone NOT NULL DEFAULT now(),
  finished_at timestamp with time zone,
  source_last_update text,
  vehicles_found integer NOT NULL DEFAULT 0,
  vehicles_created integer NOT NULL DEFAULT 0,
  vehicles_updated integer NOT NULL DEFAULT 0,
  vehicles_sold integer NOT NULL DEFAULT 0,
  error_message text,
  created_by uuid
);

GRANT SELECT ON public.vehicle_sync_runs TO authenticated;
GRANT ALL ON public.vehicle_sync_runs TO service_role;

ALTER TABLE public.vehicle_sync_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view vehicle sync runs"
  ON public.vehicle_sync_runs FOR SELECT
  TO authenticated
  USING ((SELECT public.is_staff((SELECT auth.uid()))));

CREATE INDEX vehicle_sync_runs_started_at_idx
  ON public.vehicle_sync_runs (started_at DESC);

CREATE UNIQUE INDEX vehicle_sync_runs_one_running_per_source
  ON public.vehicle_sync_runs (source)
  WHERE status = 'running';