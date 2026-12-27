import mdx from '@mdx-js/rollup'
import react from '@vitejs/plugin-react'
import verilog from 'highlight.js/lib/languages/verilog'
import rehypeHighlight from 'rehype-highlight'
import rehypeKatex from 'rehype-katex'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative URLs let the same build work at any path. See docs/adr/0001.
  base: './',
  plugins: [
    {
      enforce: 'pre',
      ...mdx({
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [
          rehypeKatex,
          [rehypeHighlight, { languages: { verilog }, aliases: { verilog: ['sv', 'systemverilog'] } }],
        ],
      }),
    },
    react(),
  ],
})
