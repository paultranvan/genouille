import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { configDefaults } from 'vitest/config';

// The app is fully static and never talks to the network, so the shipped
// bundle only allows its own origin. This matters most in the Capacitor shell,
// where the page can reach the native bridge. Delivered as a <meta> tag because
// the WebView gives no way to set response headers. Build only: the dev server
// needs an inline preamble and a websocket. `style-src 'unsafe-inline'` covers
// the inline style attributes React writes.
const contentSecurityPolicy = (): Plugin => ({
  name: 'genouille:content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content: [
          "default-src 'self'",
          "script-src 'self'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob:",
          "font-src 'self' data:",
          "connect-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'none'",
        ].join('; '),
      },
      injectTo: 'head-prepend',
    },
  ],
});

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version) },
  // Relative asset paths: the bundle is loaded from the APK, not from a domain root.
  base: './',
  plugins: [react(), contentSecurityPolicy()],
  server: { host: true, port: 5183 },
  test: {
    exclude: [...configDefaults.exclude, 'android/**', '.claude/**'],
  },
});
