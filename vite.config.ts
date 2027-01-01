import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // The Gallery has its own build config; archived sites are not Vite entry points.
  optimizeDeps: { entries: ['index.html'] },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](?:react|react-dom|scheduler)[\\/]/,
            },
            {
              name: 'vendor-three',
              test: /node_modules[\\/]three[\\/]/,
              maxSize: 460 * 1024,
            },
            {
              name: 'vendor-r3f',
              test: /node_modules[\\/](?:@react-three[\\/](?:fiber|drei)|three-stdlib)[\\/]/,
              maxSize: 460 * 1024,
            },
            {
              name: 'vendor-postprocessing',
              test: /node_modules[\\/](?:@react-three[\\/]postprocessing|postprocessing)[\\/]/,
              maxSize: 460 * 1024,
            },
            {
              name: 'vendor-animation',
              test: /node_modules[\\/](?:framer-motion|gsap)[\\/]/,
              maxSize: 460 * 1024,
            },
          ],
        },
      },
    },
  },
})
