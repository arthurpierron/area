-- Événements détectés par les hooks (rôle B).
--
-- `dedup_key` identifie l'occurrence chez le service, par exemple le numéro d'une issue.
-- La contrainte d'unicité garantit qu'une occurrence n'est enregistrée qu'une fois, même si deux
-- vérifications se croisent. Le hook insère avec ON CONFLICT DO NOTHING : une ligne insérée
-- signifie « nouvel événement », aucune ligne signifie « déjà vu ».
CREATE TABLE hook_events (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id uuid NOT NULL REFERENCES workflows (id) ON DELETE CASCADE,
  dedup_key   text NOT NULL,
  -- Les valeurs publiées par le trigger pour les nœuds suivants
  payload     jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(payload) = 'object'),
  detected_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workflow_id, dedup_key)
);
