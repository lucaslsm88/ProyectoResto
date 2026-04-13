#!/usr/bin/env node
/**
 * Reads .env.local and generates src/environments/env.ts.
 * Falls back to process.env for CI / cloud environments where .env.local is absent.
 *
 * Run manually:  node scripts/generate-env.js
 * Or via npm:    npm start / npm run build  (scripts call this automatically)
 */

const fs = require('fs');
const path = require('path');

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const lines = fs.readFileSync(filePath, 'utf-8').split('\n');
  const result = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

function get(fileVars, key) {
  const value = fileVars[key] ?? process.env[key] ?? '';
  if (!value) {
    console.warn(`  WARNING: ${key} is not set`);
  }
  return value;
}

const root = path.resolve(__dirname, '..');
const fileVars = parseEnvFile(path.join(root, '.env.local'));

const env = {
  geminiApiKey: get(fileVars, 'GEMINI_API_KEY'),
  adminEmail: get(fileVars, 'ADMIN_EMAIL'),
  firebase: {
    apiKey: get(fileVars, 'FIREBASE_API_KEY'),
    authDomain: get(fileVars, 'FIREBASE_AUTH_DOMAIN'),
    projectId: get(fileVars, 'FIREBASE_PROJECT_ID'),
    storageBucket: get(fileVars, 'FIREBASE_STORAGE_BUCKET'),
    messagingSenderId: get(fileVars, 'FIREBASE_MESSAGING_SENDER_ID'),
    appId: get(fileVars, 'FIREBASE_APP_ID'),
    firestoreDatabaseId: get(fileVars, 'FIREBASE_DATABASE_ID'),
  },
};

const output = `// AUTO-GENERATED — do not edit directly.
// Source: .env.local  |  Regenerate: node scripts/generate-env.js

export const env = ${JSON.stringify(env, null, 2)} as const;
`;

const outDir = path.join(root, 'src', 'environments');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'env.ts'), output);
console.log('✔  src/environments/env.ts generated');
