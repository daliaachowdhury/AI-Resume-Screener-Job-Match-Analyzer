/** @type {import("eslint").Linter.Config[]} */
export default [
  {
    ignores: ['node_modules/**', '.next/**', 'out/**', '.next/types/**', 'dist/**']
  },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'module'
    },
    rules: {}
  }
];
