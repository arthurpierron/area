const a11yPlugin = require('eslint-plugin-react-native-a11y');

// Every rule of the plugin's "all" preset, forced to "error" so the build
// fails on any accessibility regression.
const a11yRules = Object.fromEntries(
  Object.keys(a11yPlugin.configs.all.rules).map(rule => [rule, 'error']),
);

module.exports = {
  root: true,
  extends: '@react-native',
  plugins: ['react-native-a11y'],
  rules: a11yRules,
};
