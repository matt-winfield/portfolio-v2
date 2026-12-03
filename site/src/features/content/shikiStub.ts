/**
 * Stands in for the `shiki` package in the Worker bundle (vite.config.ts). rehype-pretty-code
 * imports Shiki's full bundle (every grammar and the WebAssembly engine, ~3 MB gzipped, more than
 * the Workers Free size limit) only for its default highlighter, which highlight.server.ts
 * replaces with a fine-grained one.
 */
export function getSingletonHighlighter(): never {
  throw new Error(
    "Shiki's full bundle isn't in the Worker: pass getHighlighter (highlight.server.ts)",
  );
}
