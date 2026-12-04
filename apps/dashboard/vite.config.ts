/// <reference types='vitest' />
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

function readEnvFile(filename: string): Record<string, string> {
  const path = resolve(__dirname, filename);
  if (!existsSync(path)) return {};
  const values: Record<string, string> = {};
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

export default defineConfig(({ mode }) => {
  // Mode files win over a generic .env. Nx copies .env into process.env, and
  // Vite's loadEnv then keeps that value, so a production build was shipping
  // the local Hasura URL.
  const modeEnv = readEnvFile(`.env.${mode}`);
  const modeLocalEnv = readEnvFile(`.env.${mode}.local`);
  const envHasuraDomain =
    process.env.HASURA_DOMAIN &&
    process.env.HASURA_DOMAIN !== 'https://dynamic-link.hasura.app'
      ? process.env.HASURA_DOMAIN
      : '';
  const hasuraDomain =
    modeLocalEnv.HASURA_DOMAIN ||
    modeEnv.HASURA_DOMAIN ||
    envHasuraDomain ||
    '';
  const publicLinkDomain =
    modeLocalEnv.PUBLIC_LINK_DOMAIN ||
    modeEnv.PUBLIC_LINK_DOMAIN ||
    process.env.PUBLIC_LINK_DOMAIN ||
    '';

  return {
    root: __dirname,
    define: {
      'process.env.HASURA_DOMAIN': JSON.stringify(hasuraDomain),
      'process.env.PUBLIC_LINK_DOMAIN': JSON.stringify(publicLinkDomain),
    },
    cacheDir: '../../node_modules/.vite/apps/dashboard',
    server: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true,
      hmr: false,
    },
    preview: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react()],
    // Uncomment this if you are using workers.
    // worker: {
    //  plugins: [ nxViteTsPaths() ],
    // },
    build: {
      outDir: '../../dist/apps/dashboard',
      emptyOutDir: true,
      reportCompressedSize: true,
      commonjsOptions: {
        transformMixedEsModules: true,
      },
    },
    test: {
      name: '@dynamic-link/dashboard',
      watch: false,
      globals: true,
      environment: 'jsdom',
      include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
      reporters: ['default'],
      coverage: {
        reportsDirectory: './test-output/vitest/coverage',
        provider: 'v8' as const,
      },
    },
  };
});
