import { defineConfig } from 'vite'
import { paraglideVitePlugin } from '@inlang/paraglide-js'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import tailwindcss from '@tailwindcss/vite'

import viteReact from '@vitejs/plugin-react'

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    paraglideVitePlugin({
      project: './project.inlang',
      outdir: './src/paraglide',
      outputStructure: 'message-modules',
      emitTsDeclarations: true,
      strategy: ['url', 'cookie', 'preferredLanguage', 'baseLocale'],
      urlPatterns: [
        {
          pattern: '/',
          localized: [
            ['id', '/id'],
            ['en', '/en'],
          ],
        },
        {
          pattern: '/about',
          localized: [
            ['id', '/id/about'],
            ['en', '/en/about'],
          ],
        },
        {
          pattern: '/projects',
          localized: [
            ['id', '/id/projects'],
            ['en', '/en/projects'],
          ],
        },
        {
          pattern: '/projects/:slug',
          localized: [
            ['id', '/id/projects/:slug'],
            ['en', '/en/projects/:slug'],
          ],
        },
        {
          pattern: '/journal',
          localized: [
            ['id', '/id/jurnal'],
            ['en', '/en/journal'],
          ],
        },
      ],
    }),
    tanstackStart({ server: { entry: 'server.ts' } }),
    viteReact(),
    tailwindcss(),
  ],
})

export default config
