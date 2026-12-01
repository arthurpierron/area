import { act, fireEvent, render, screen } from '@testing-library/react-native';
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

import App from '../App';
import i18n, { detectLanguage } from '../src/i18n';
import en from '../src/i18n/locales/en.json';
import fr from '../src/i18n/locales/fr.json';

function flatKeys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? flatKeys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

describe('translations', () => {
  it('have the same keys in French and English', () => {
    expect(flatKeys(fr).sort()).toEqual(flatKeys(en).sort());
  });

  it('detects the language from a locale', () => {
    expect(detectLanguage('fr-FR')).toBe('fr');
    expect(detectLanguage('en-US')).toBe('en');
    expect(detectLanguage('de-DE')).toBe('en');
  });
});

describe('home screen', () => {
  beforeEach(async () => {
    await act(async () => {
      await i18n.changeLanguage('fr');
    });
  });

  it('switches from French to English and marks the button as selected', async () => {
    await render(<App />);

    expect(screen.getByRole('header')).toHaveTextContent(fr.home.title);

    await fireEvent.press(screen.getByRole('button', { name: 'English' }));

    expect(screen.getByRole('header')).toHaveTextContent(en.home.title);
    expect(
      screen.getByRole('button', { name: 'English', selected: true }),
    ).toBeTruthy();
  });

  it('gives every button a non-empty accessible label', async () => {
    await render(<App />);

    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThan(0);
    buttons.forEach(button => {
      expect(button.props.accessibilityLabel).toBeTruthy();
    });
  });
});
