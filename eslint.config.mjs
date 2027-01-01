// A single linter for the three packages: backend (CommonJS), frontend (React + Vite) and mobile (Expo).
import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import reactHooks from 'eslint-plugin-react-hooks';
import { reactRefresh } from 'eslint-plugin-react-refresh';
import globals from 'globals';

const jsx = { parserOptions: { ecmaFeatures: { jsx: true } } };

export default [
  { ignores: ['**/dist*/**', '**/coverage/**', '**/node_modules/**', '**/.expo/**'] },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.node } },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      complexity: ['error', 15],
      'max-depth': ['error', 4],
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    // warn and error are allowed: the screens use them to log API failures.
    files: ['*/src/**'],
    rules: { 'no-console': ['error', { allow: ['warn', 'error'] }] },
  },
  { files: ['backend/**/*.js'], languageOptions: { sourceType: 'commonjs' } },
  {
    ...reactHooks.configs.flat.recommended,
    files: ['frontend/**/*.{js,jsx}', 'mobile/**/*.js'],
    languageOptions: { ...jsx, globals: { ...globals.browser } },
  },
  {
    files: ['frontend/src/**/*.jsx'],
    plugins: { 'react-refresh': reactRefresh.plugin },
    rules: { 'react-refresh/only-export-components': ['error', { allowConstantExport: true }] },
  },
  {
    files: ['backend/tests/**', 'mobile/__tests__/**'],
    languageOptions: { globals: { ...globals.jest } },
  },
  {
    files: ['*/tests/**', '*/__tests__/**'],
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off' },
  },
  prettier,
];
