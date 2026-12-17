import globals from 'globals';
import react from 'eslint-plugin-react';
export default [
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest', sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { react },
    settings: { react: { version: '18' } },
    rules: { ...react.configs.recommended.rules, 'react/prop-types': 'off', 'react/react-in-jsx-scope': 'off' },
  },
];
