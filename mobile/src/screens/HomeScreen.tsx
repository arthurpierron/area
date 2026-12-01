import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '../i18n';
import { theme } from '../theme';

/**
 * Home screen: title, intro and a language switcher (French / English).
 * Contains no business logic; every user-facing string comes from i18n.
 */
export function HomeScreen() {
  const { t, i18n } = useTranslation();

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        {t('home.title')}
      </Text>
      <Text style={styles.intro}>{t('home.intro')}</Text>
      <Text style={styles.groupLabel}>{t('language.label')}</Text>
      <View style={styles.languages}>
        {SUPPORTED_LANGUAGES.map(lng => {
          const selected = i18n.resolvedLanguage === lng;
          return (
            <Pressable
              key={lng}
              accessibilityRole="button"
              accessibilityLabel={t(`language.${lng}`)}
              accessibilityHint={t('language.hint')}
              accessibilityState={{ selected }}
              onPress={() => i18n.changeLanguage(lng)}
              style={[styles.button, selected && styles.buttonSelected]}
            >
              <Text
                style={[
                  styles.buttonText,
                  selected && styles.buttonTextSelected,
                ]}
              >
                {t(`language.${lng}`)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.large,
    backgroundColor: theme.colors.background,
  },
  title: {
    fontSize: theme.fontSizes.title,
    fontWeight: theme.fontWeights.title,
    color: theme.colors.text,
    marginBottom: theme.spacing.medium,
  },
  intro: {
    fontSize: theme.fontSizes.body,
    color: theme.colors.mutedText,
    marginBottom: theme.spacing.large,
  },
  groupLabel: {
    fontSize: theme.fontSizes.body,
    color: theme.colors.text,
    marginBottom: theme.spacing.small,
  },
  languages: { flexDirection: 'row', gap: theme.spacing.small },
  button: {
    minHeight: theme.minTouchTarget,
    minWidth: theme.minTouchTarget,
    paddingHorizontal: theme.spacing.medium,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius,
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  buttonSelected: { backgroundColor: theme.colors.primary },
  buttonText: { fontSize: theme.fontSizes.body, color: theme.colors.primary },
  buttonTextSelected: { color: theme.colors.onPrimary },
});
