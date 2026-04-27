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
    devtools(),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
    nitro({
      // Nitro options go here
    }),
  ],
  optimizeDeps: {
    include: ["@abaplint/transpiler", "@abaplint/runtime", "@abaplint/core"],
    exclude: ["@resvg/resvg-js", "satori", "@huggingface/transformers", "fsevents", "onnxruntime-node"],
  },
  ssr: {
    external: ["@resvg/resvg-js", "satori", "@huggingface/transformers", "fsevents", "onnxruntime-node"],
    noExternal: [],
  },
})