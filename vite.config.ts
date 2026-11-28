import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function resolveSiteUrl(): string {
  const raw =
    process.env.VITE_SITE_URL ||
    process.env.URL ||
    process.env.DEPLOY_PRIME_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '') ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '');
  return raw.replace(/\/+$/, '');
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'absolute-og-image',
      transformIndexHtml(html) {
        const siteUrl = resolveSiteUrl();
        if (!siteUrl) return html;
        return html.replace(/content="\/og-image\.jpg"/g, `content="${siteUrl}/og-image.jpg"`);
      },
    },
  ],
  server: {
    port: 5240,
    strictPort: true,
  },
});

