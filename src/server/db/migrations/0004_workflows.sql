-- Workflows et nœuds (rôle A).
CREATE TABLE workflows (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name       text NOT NULL,
  -- Un workflow désactivé est conservé mais ses événements ne lancent aucun run
  enabled    boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX workflows_user_id_idx ON workflows (user_id);

-- Un nœud par ligne.
--   type   : identifiant du type de nœud dans le registre du serveur ('github.new_issue'…)
--   params : paramètres propres à ce type. Ajouter un type de nœud ne modifie pas le schéma ;
--            leur contenu est validé par le moteur à la sauvegarde, pas par la base.
--   branch, position : place du nœud dans le workflow
--            main        la chaîne normale, le trigger en position 0
--            then, else  les deux branches d'une condition
-- Le nombre de nœuds n'est borné par rien. Les règles de structure (au plus une condition,
-- branches terminales…) sont vérifiées par le moteur à la sauvegarde.
CREATE TABLE workflow_nodes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id uuid NOT NULL REFERENCES workflows (id) ON DELETE CASCADE,
  type        text NOT NULL,
  params      jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(params) = 'object'),
  branch      text NOT NULL DEFAULT 'main' CHECK (branch IN ('main', 'then', 'else')),
  position    integer NOT NULL CHECK (position >= 0),
  UNIQUE (workflow_id, branch, position)
);
