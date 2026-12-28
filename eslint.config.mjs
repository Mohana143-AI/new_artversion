import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'ArtVerse-New/**/*', 'src/**/*', 'server.ts'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
