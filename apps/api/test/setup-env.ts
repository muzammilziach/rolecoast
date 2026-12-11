import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const envTestPath = fileURLToPath(new URL('../.env.test', import.meta.url));

if (!existsSync(envTestPath)) {
  throw new Error(
    'apps/api/.env.test is missing. Copy apps/api/.env.test.example and fill in the separate test Supabase project.',
  );
}

for (const key of [
  'SUPABASE_URL',
  'SUPABASE_PUBLISHABLE_KEY',
  'SUPABASE_SECRET_KEY',
  'SUPABASE_TEST_DB_URL',
]) {
  delete process.env[key];
}

process.loadEnvFile(envTestPath);

const supabaseUrl = process.env.SUPABASE_URL;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !publishableKey || !secretKey) {
  throw new Error(
    'SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY are required in apps/api/.env.test',
  );
}

const productionRefPath = fileURLToPath(
  new URL('../../../supabase/.temp/project-ref', import.meta.url),
);

if (existsSync(productionRefPath)) {
  const productionRef = readFileSync(productionRefPath, 'utf8').trim();
  const testRef = new URL(supabaseUrl).hostname.split('.')[0];

  if (productionRef && testRef === productionRef) {
    throw new Error(
      'SUPABASE_URL in apps/api/.env.test points at the production project. Use the separate test project.',
    );
  }
}
