import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { nitro } from "nitro/vite";
import { nodePolyfills } from 'vite-plugin-node-polyfills'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    nodePolyfills({
      // To add only specific polyfills, add them here. If no option is passed, adds all polyfills
      include: ['buffer'],
      globals: {
        Buffer: true
      }
    }),
    nitro({ preset: "bun" }),
    devtools(),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
  optimizeDeps: {
    include: ["@abaplint/transpiler", "@abaplint/runtime", "@abaplint/core"],
    exclude: ["@resvg/resvg-js", "satori", "@huggingface/transformers"],
  },
  ssr: {
    external: ["@resvg/resvg-js", "satori", "@huggingface/transformers"],
    noExternal: [],
  },
})
