import js from '@eslint/js'
import hooks from 'eslint-plugin-react-hooks'
import ts from 'typescript-eslint'

// speech, sound and phone features have one door: the platform package
const door = [
  'speechSynthesis',
  'SpeechSynthesisUtterance',
  'SpeechRecognition',
  'webkitSpeechRecognition',
  'AudioContext',
  'Audio',
]
const msg = 'Only the platform package may use this. Add it to the Platform interface.'

export default ts.config(
  {
    ignores: [
      '**/dist',
      '**/node_modules',
      '.claude',
      'prototype',
      'app/public',
      'docs',
      '**/test-results',
      '**/playwright-report',
    ],
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    files: ['app/**/*.tsx'],
    plugins: { 'react-hooks': hooks },
    rules: { 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error' },
  },
  { rules: { 'no-undef': 'off' } },
  {
    files: ['app/**', 'core/**', 'content/**', 'e2e/**'],
    rules: {
      'no-restricted-globals': ['error', ...door.map((name) => ({ name, message: msg }))],
      'no-restricted-properties': [
        'error',
        ...door.flatMap((property) => ['window', 'globalThis'].map((object) => ({ object, property, message: msg }))),
      ],
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@capacitor/*', '@capacitor-community/*'], message: msg }] },
      ],
    },
  },
  // core is plain logic: no screens, no device
  {
    files: ['core/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['react', 'react-dom', 'dexie', '@n5/app', '@n5/platform', '@capacitor/*'] },
      ],
    },
  },
)
