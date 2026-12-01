-- Runs et état de chaque nœud exécuté (rôle A).
-- Un run est une exécution d'un workflow, lancée par un événement.
CREATE TABLE runs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id uuid NOT NULL REFERENCES workflows (id) ON DELETE CASCADE,
  -- NULL : l'événement a été purgé, ou le run n'en vient pas
  event_id    uuid REFERENCES hook_events (id) ON DELETE SET NULL,
  status      text NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending', 'running', 'succeeded', 'failed')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  started_at  timestamptz,
  finished_at timestamptz
);

-- Historique d'un workflow, du plus récent au plus ancien
CREATE INDEX runs_workflow_id_created_at_idx ON runs (workflow_id, created_at DESC);

-- Une ligne par nœud exécuté dans un run, écrite au fil de l'exécution :
-- un run interrompu se relit et se reprend à partir de ses étapes.
CREATE TABLE run_steps (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id      uuid NOT NULL REFERENCES runs (id) ON DELETE CASCADE,
  -- NULL : le nœud a été supprimé du workflow depuis ; l'historique reste lisible grâce à node_type
  node_id     uuid REFERENCES workflow_nodes (id) ON DELETE SET NULL,
  node_type   text NOT NULL,
  status      text NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending', 'running', 'succeeded', 'failed')),
  -- Les valeurs publiées par le nœud, que les nœuds suivants référencent par key paths
  output      jsonb,
  error       text,
  started_at  timestamptz,
  finished_at timestamptz
);

CREATE INDEX run_steps_run_id_idx ON run_steps (run_id);
