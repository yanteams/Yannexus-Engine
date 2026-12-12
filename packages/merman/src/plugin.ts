import { Plugin } from "@yannexus/plugin/tui"
import { createMermaidCodeBlockRenderer } from "./markdown.js"
import { resolveYanNexusDiagramPalette } from "./palette.js"

export default Plugin.define({
  id: "yannexus.merman",
  setup(context) {
    context.markdown.registerCodeBlockRenderer(
      "mermaid",
      createMermaidCodeBlockRenderer(context.renderer, () => ({
        colors: resolveYanNexusDiagramPalette(context.theme, context.themeMode),
      })),
    )
  },
})
