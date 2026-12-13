import { defineConfig } from 'vite';

// Keep this separate: React Router also starts a preview server before HTML exists.
export default defineConfig({
  appType: 'mpa',
  build: { outDir: 'build/client' },
  plugins: [{
    name: 'preview-directory-index',
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url && (req.method === 'GET' || req.method === 'HEAD')) {
          const [path] = req.url.split('?');
          if (/\/[^/.]+$/.test(path)) req.url = `${path}/${req.url.slice(path.length)}`;
        }
        next();
      });
    },
  }],
});
