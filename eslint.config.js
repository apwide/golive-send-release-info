import eslint from '@eslint/js'
import tseslint from 'typescript-eslint'

export default [
  {
    ignores: ['dist/', '**/src/client/', 'node_modules/', 'tsup.config.ts']
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended
]
