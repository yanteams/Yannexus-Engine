import { describe, expect, test } from "bun:test"
import { OauthCallbackPage } from "../src/oauth/page"

describe("OauthCallbackPage", () => {
  test("escapes bootstrap options embedded in the inline script", () => {
    const html = OauthCallbackPage.bootstrap({
      provider: `xAI</script><script>alert("provider")</script>`,
      tokenPath: `/token</script><script>alert("path")</script>`,
    })

    expect(html.match(/<\/script>/g)).toHaveLength(1)
    expect(html).toContain(`xAI\\u003c/script>\\u003cscript>alert(\\\"provider\\\")\\u003c/script>`)
    expect(html).toContain(`/token\\u003c/script>\\u003cscript>alert(\\\"path\\\")\\u003c/script>`)
  })

  test("pages carry the YanNexus brand, never opencode, and hide raw OAuth errors", () => {
    const pages = [
      OauthCallbackPage.success({ provider: "ChatGPT" }),
      OauthCallbackPage.error("access_denied", { provider: "ChatGPT" }),
      OauthCallbackPage.bootstrap({ tokenPath: "/token", provider: "DigitalOcean" }),
    ]
    for (const html of pages) {
      expect(html.toLowerCase()).not.toContain("opencode")
      expect(html).toContain("YanNexus</span>")
      expect(html).toContain("data:image/webp;base64,")
      expect(html).toContain("var(--ds-background-surface)")
    }
    expect(pages[0]).toContain("<title>Authorization successful · YanNexus</title>")
    expect(pages[1]).not.toContain("access_denied")
  })
})
