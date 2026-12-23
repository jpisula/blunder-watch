import js from '@eslint/js';
import next from '@next/eslint-plugin-next';
import reactHooks from 'eslint-plugin-react-hooks';
import ts from 'typescript-eslint';

const typescript = ['**/*.{ts,tsx}'];
const boundary = (...groups) => [
  'error',
  {
    patterns: groups.map((group) => ({
      group,
      message: 'Respect the workspace boundaries in docs/architecture.md.',
    })),
  },
];
const privateFiles = [
  '@blunderwatch/*/*',
  '**/apps/*/**',
  '**/packages/*/**',
  '**/domain/src/**',
  '**/web/src/**',
  '**/db/src/**',
  '**/worker/src/**',
];

export default ts.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/.next/**',
      '**/.turbo/**',
      '**/coverage/**',
      '**/dist/**',
      '**/next-env.d.ts',
      '**/test-results/**',
      '**/playwright-report/**',
    ],
  },
  {
    files: ['**/*.mjs'],
    rules: { ...js.configs.recommended.rules },
  },
  {
    files: typescript,
    extends: [js.configs.recommended, ...ts.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      'no-restricted-imports': boundary(privateFiles),
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      'no-debugger': 'error',
      'no-console': 'error',
    },
  },
  {
    files: ['packages/domain/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: privateFiles, message: 'Use only local domain files.' },
            {
              regex: '^(?![.]{1,2}/|vitest$)',
              message: 'Keep the domain independent of external packages.',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        'process',
        'fetch',
        'window',
        'document',
        'localStorage',
        'setTimeout',
        'setInterval',
      ],
      'no-restricted-properties': [
        'error',
        { object: 'Date', property: 'now' },
        { object: 'Math', property: 'random' },
      ],
    },
  },
  {
    files: ['packages/db/**/*.ts'],
    rules: {
      'no-restricted-imports': boundary(privateFiles, [
        '@blunderwatch/web',
        '@blunderwatch/worker',
        'react',
        'next',
        'next/**',
      ]),
    },
  },
  {
    files: ['apps/worker/src/**/*.ts'],
    rules: {
      'no-restricted-imports': boundary(privateFiles, [
        '@blunderwatch/web',
        'react',
        'next',
        'next/**',
        'pg',
        'drizzle-orm',
        'drizzle-orm/**',
      ]),
    },
  },
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    plugins: { '@next/next': next, 'react-hooks': reactHooks },
    settings: { next: { rootDir: 'apps/web/' } },
    rules: {
      ...next.configs.recommended.rules,
      ...next.configs['core-web-vitals'].rules,
      ...reactHooks.configs.recommended.rules,
      'no-restricted-imports': boundary(privateFiles, [
        '@blunderwatch/worker',
        'pg',
        'drizzle-orm',
        'drizzle-orm/**',
      ]),
    },
  },
  {
    files: [
      '**/*.test.{ts,tsx,mjs}',
      '**/*.spec.{ts,tsx}',
      '**/*.integration.ts',
      '**/*.contract.ts',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'CallExpression[callee.property.name=/^(only|skip|todo|fixme)$/]',
          message: 'Do not leave focused or disabled tests in the suite.',
        },
        {
          selector: 'CallExpression[callee.property.name=waitForTimeout]',
          message: 'Wait for the observable state, not the clock.',
        },
      ],
    },
  },
);
