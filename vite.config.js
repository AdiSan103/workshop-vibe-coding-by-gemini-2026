import { defineConfig } from 'vite'

// Pages: public site (/), admin panel (/admin/), slides (/presentation/).
export default defineConfig({
  build: {
    rollupOptions: {
      input: { main: 'index.html', admin: 'admin/index.html', presentation: 'presentation/index.html', spin: 'spin-wheels/index.html' },
    },
  },
  plugins: [{
    // dev server only: /admin -> /admin/, /presentation -> /presentation/ (static hosts already do this)
    name: 'trailing-slash',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url.split('?')[0]
        if (['/admin', '/presentation', '/spin-wheels'].includes(path)) {
          res.writeHead(301, { Location: path + '/' + req.url.slice(path.length) })
          return res.end()
        }
        next()
      })
    },
  }],
})
