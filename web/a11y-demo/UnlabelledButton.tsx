// Démonstration volontaire pour la défense du jalon Plan : ce fichier contient
// des erreurs d'accessibilité que le linter doit signaler.
// Lancer : npm run lint:a11y-demo  (la commande DOIT échouer)

export function UnlabelledButton() {
  return (
    <div>
      {/* Bouton sans libellé : un lecteur d'écran annonce seulement « bouton ». */}
      <button type="button"></button>
      {/* Image sans texte alternatif. */}
      <img src="/logo.png" />
      {/* Élément non interactif cliquable : inaccessible au clavier. */}
      <div onClick={() => alert('clic')}>Supprimer</div>
    </div>
  )
}
