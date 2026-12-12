// @ts-check
// Regras de Angular, TypeScript e JSDoc, com as do SonarJS (as mesmas do SonarQube).
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import prettier from 'eslint-config-prettier/flat';
import jsdoc from 'eslint-plugin-jsdoc';
import sonarjs from 'eslint-plugin-sonarjs';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const ANGULAR_FILE =
  'Program:has(Decorator[expression.callee.name=/^(Component|Directive|Pipe|Injectable|Service)$/])';
const LOOSE_DECLARATION =
  ':matches(TSInterfaceDeclaration, TSTypeAliasDeclaration, TSEnumDeclaration, VariableDeclaration, FunctionDeclaration)';
const LOOSE_DECLARATION_MESSAGE =
  'Tipos, constantes e funções ficam em arquivos próprios (*.types.ts, *.constants.ts, *.utils.ts), fora do componente ou serviço.';
const COMPONENT = "ClassDeclaration:has(Decorator[expression.callee.name='Component'])";
const JSDOC_MESSAGE =
  'JSDoc só em funções e métodos públicos de serviços, utils, pipes e data-access; componentes, propriedades e métodos usados pelo template não levam.';

const ZONELESS = [
  {
    name: '@angular/core',
    importNames: ['provideZoneChangeDetection'],
    message: 'O projeto é zoneless: use provideZonelessChangeDetection().',
  },
];
const APP_IMPORTS = [
  { group: ['zone.js', 'zone.js/*'], message: 'O projeto é zoneless: não importe o Zone.js.' },
  {
    group: ['@core/*/*', '@shared/*/*', '@pages/*/*'],
    message:
      'Importe pela fronteira pública (index.ts) da pasta, como @core/layout ou @shared/utils.',
  },
  {
    group: ['**/components/*/*'],
    message: 'Importe pelo index.ts da pasta components.',
  },
];

export default defineConfig(
  {
    ignores: ['node_modules/**', '.angular/**', 'dist/**', 'out-tsc/**', 'coverage/**'],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
      sonarjs.configs.recommended,
    ],
    processor: angular.processInlineTemplates,
    languageOptions: {
      globals: globals.browser,
    },
    plugins: { jsdoc },
    settings: { jsdoc: { mode: 'typescript' } },
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-class-suffix': 'off',
      '@angular-eslint/directive-class-suffix': 'off',
      '@angular-eslint/prefer-inject': 'error',
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        { allowExpressions: true, allowTypedFunctionExpressions: true },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      'no-nested-ternary': 'error',
      'no-restricted-imports': ['error', { paths: ZONELESS, patterns: APP_IMPORTS }],
      'jsdoc/check-alignment': 'error',
      'jsdoc/check-param-names': 'error',
      'jsdoc/check-tag-names': 'error',
      'jsdoc/no-blank-blocks': 'error',
      'jsdoc/no-types': 'error',
      'jsdoc/require-description': 'error',
      'jsdoc/require-param': 'error',
      'jsdoc/require-param-description': 'error',
      'jsdoc/require-returns': 'error',
      'jsdoc/require-returns-description': 'error',
      'jsdoc/no-restricted-syntax': [
        'error',
        {
          contexts: [
            { comment: 'JsdocBlock', context: COMPONENT, message: JSDOC_MESSAGE },
            { comment: 'JsdocBlock', context: 'PropertyDefinition', message: JSDOC_MESSAGE },
            {
              comment: 'JsdocBlock',
              context: "MethodDefinition[accessibility='protected']",
              message: JSDOC_MESSAGE,
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['src/**/*.spec.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: `${ANGULAR_FILE} > ${LOOSE_DECLARATION}`, message: LOOSE_DECLARATION_MESSAGE },
        {
          selector: `${ANGULAR_FILE} > ExportNamedDeclaration > ${LOOSE_DECLARATION}`,
          message: LOOSE_DECLARATION_MESSAGE,
        },
      ],
    },
  },
  {
    files: ['**/*.constants.ts'],
    rules: {
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'variable', modifiers: ['const', 'global'], format: ['UPPER_CASE'] },
      ],
    },
  },
  {
    files: ['src/**/*.spec.ts'],
    rules: {
      // Nos testes, os passos e dados repetidos e os helpers curtos deixam cada caso legível sozinho.
      'sonarjs/no-duplicate-string': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      'jsdoc/require-param': 'off',
      'jsdoc/require-returns': 'off',
    },
  },
  {
    files: ['**/*.html'],
    ignores: ['src/index.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
    },
  },
  prettier,
);
