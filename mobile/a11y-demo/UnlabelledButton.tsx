// Démonstration volontaire : ce fichier contient des erreurs d'accessibilité
// que le linter doit signaler (eslint-plugin-react-native-a11y).
// Lancer : npm run lint:a11y-demo  (la commande DOIT échouer)

import { Image, Pressable, TouchableOpacity, View } from 'react-native';

export function UnlabelledButton() {
  return (
    <View>
      {/* Pressable sans rôle ni libellé : un lecteur d'écran n'annonce rien d'utile. */}
      <Pressable accessible onPress={() => {}} />
      {/* Touchable sans rôle ni libellé. */}
      <TouchableOpacity onPress={() => {}} />
      {/* Image sans libellé d'accessibilité. */}
      <Image source={{ uri: 'https://example.com/logo.png' }} />
    </View>
  );
}
