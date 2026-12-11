#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const envPath = fileURLToPath(new URL('../apps/api/.env.test', import.meta.url));
const productionRefPath = fileURLToPath(
  new URL('../supabase/.temp/project-ref', import.meta.url),
);
const cliPath = fileURLToPath(
  new URL('../node_modules/supabase/dist/supabase.js', import.meta.url),
);
const typesPath = fileURLToPath(
  new URL('../apps/api/src/database/database.types.ts', import.meta.url),
);

const usage =
  'Usage: node scripts/test-db.mjs <status|push|types> [--dry-run]';
const [command = 'push', ...flags] = process.argv.slice(2);

if (!['status', 'push', 'types'].includes(command)) fail(usage);
if (flags.some((flag) => flag !== '--dry-run')) fail(usage);
if ((command === 'status' || command === 'types') && flags.length) fail(usage);

if (!existsSync(envPath)) {
  fail('apps/api/.env.test is missing. Copy apps/api/.env.test.example and fill it in.');
}

// Load only test values: exported shell variables must not leak in.
for (const key of [
  'NODE_ENV',
  'SUPABASE_URL',
  'SUPABASE_PUBLISHABLE_KEY',
  'SUPABASE_SECRET_KEY',
  'SUPABASE_TEST_DB_URL',
]) {
  delete process.env[key];
}

process.loadEnvFile(envPath);

if (process.env.NODE_ENV !== 'test') {
  fail('NODE_ENV in apps/api/.env.test must be test.');
}

const supabaseUrl = process.env.SUPABASE_URL;
const dbUrl = process.env.SUPABASE_TEST_DB_URL;

if (!supabaseUrl) fail('SUPABASE_URL is missing from apps/api/.env.test.');
if (!dbUrl) fail('SUPABASE_TEST_DB_URL is missing from apps/api/.env.test.');

let apiRef;
let dbRef;
let dbHost;

try {
  const apiUrl = new URL(supabaseUrl);
  if (apiUrl.protocol !== 'https:') throw new Error('not https');
  apiRef = apiUrl.hostname.split('.')[0];

  const databaseUrl = new URL(dbUrl);
  if (!['postgres:', 'postgresql:'].includes(databaseUrl.protocol)) {
    throw new Error('not postgres');
  }
  dbHost = databaseUrl.hostname;
  dbRef = projectRefFromDbUrl(databaseUrl);
} catch {
  fail('SUPABASE_URL or SUPABASE_TEST_DB_URL is not a valid test project URL.');
}

if (!apiRef || !dbRef) {
  fail(
    'Could not determine the project ref from SUPABASE_TEST_DB_URL. Use the direct or session-pooler URL.',
  );
}

if (apiRef !== dbRef) {
  fail('SUPABASE_URL and SUPABASE_TEST_DB_URL point at different projects.');
}

if (existsSync(productionRefPath)) {
  const productionRef = readFileSync(productionRefPath, 'utf8').trim();

  if (productionRef && (apiRef === productionRef || dbRef === productionRef)) {
    fail(
      'Refusing to target the linked production project. Point .env.test at the test project.',
    );
  }
}

console.log(`Test DB target: project ${dbRef} via ${dbHost}.`);

if (command === 'types') {
  const result = spawnSync(
    process.execPath,
    [cliPath, 'gen', 'types', 'typescript', `--remote=${dbUrl}`],
    { cwd: root, encoding: 'utf8' },
  );

  if (result.error) {
    fail(`Could not run the Supabase CLI: ${result.error.message}`);
  }
  if (result.status !== 0) {
    process.stderr.write(result.stderr ?? '');
    process.exit(result.status ?? 1);
  }

  writeFileSync(typesPath, result.stdout);
  console.log(`Wrote ${typesPath}`);
  process.exit(0);
}

const args =
  command === 'status'
    ? ['migration', 'list', `--remote=${dbUrl}`]
    : [
        'db',
        'push',
        `--remote=${dbUrl}`,
        ...(flags.includes('--dry-run') ? ['--dry-run'] : ['--yes']),
      ];

const result = spawnSync(process.execPath, [cliPath, ...args], {
  cwd: root,
  stdio: 'inherit',
});

if (result.error) {
  fail(`Could not run the Supabase CLI: ${result.error.message}`);
}

process.exit(result.status ?? 1);

function projectRefFromDbUrl(url) {
  const user = decodeURIComponent(url.username);
  const userRef = user.includes('.') ? user.split('.').at(-1) : undefined;
  if (userRef) return userRef;

  const parts = url.hostname.split('.');
  return parts[0] === 'db' ? parts[1] : undefined;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
