// Branded HTML pages for local OAuth callback servers.
//
// These are served by the loopback HTTP servers that finish an OAuth exchange
// (MCP, Codex/ChatGPT, xAI, Snowflake, DigitalOcean, ...). The functions return
// a fully self-contained HTML string with no external assets, so they work
// offline and drop into any transport (`res.end(...)`, Effect `response.end`,
// etc.).
//
// The visual language mirrors the YanNexus app: the design tokens are a curated
// subset of the OC-2 semantic tokens in `packages/ui/src/styles/theme.css`, and
// the brand row is the YanNexus app logo and name. The error pages show plain
// words only: the raw OAuth error (a code such as "access_denied") is never shown.

export interface CallbackPageOptions {
  /** Friendly integration name shown as a subtitle, e.g. "xAI", "Snowflake", "MCP". */
  provider?: string
  /** Attempt to close the window shortly after success. Defaults to true. */
  autoClose?: boolean
}

export function success(options?: CallbackPageOptions) {
  const provider = options?.provider
  return renderDocument({
    title: "Authorization successful",
    body: renderCard({
      status: "success",
      headline: "Authorization successful",
      message: provider ? `YanNexus is now connected to ${escapeHtml(provider)}.` : "YanNexus is now authorized.",
      footnote: "You can close this window.",
    }),
    script: options?.autoClose === false ? undefined : AUTO_CLOSE_SCRIPT,
  })
}

// `_detail` is the raw OAuth error; callers still pass it, but users only see plain words.
export function error(_detail: string, options?: CallbackPageOptions) {
  const provider = options?.provider
  return renderDocument({
    title: "Authorization failed",
    body: renderCard({
      status: "error",
      headline: "Authorization failed",
      message: provider
        ? `YanNexus couldn't finish connecting to ${escapeHtml(provider)}.`
        : "YanNexus couldn't complete authorization.",
      footnote: "Close this window and try again from YanNexus.",
    }),
  })
}

export interface BootstrapOptions {
  /** Same-origin path the in-browser script POSTs the parsed callback to. */
  tokenPath: string
  provider?: string
}

// For flows where the credential arrives in the URL fragment (implicit grant),
// the browser must relay it back to the loopback server. This renders a pending
// page whose script reads the fragment, POSTs it to `tokenPath`, then resolves
// to the success or error state in place.
export function bootstrap(options: BootstrapOptions) {
  return renderDocument({
    title: "Finishing sign-in",
    body: renderCard({
      status: "pending",
      headline: "Finishing sign-in",
      message: options.provider
        ? `Completing your ${escapeHtml(options.provider)} authorization.`
        : "Completing authorization.",
      footnote: "You can close this window once sign-in finishes.",
    }),
    script: bootstrapScript(options),
  })
}

export * as OauthCallbackPage from "./page.js"

type Status = "pending" | "success" | "error"

function renderCard(input: { status: Status; headline: string; message: string; footnote: string }) {
  return `<main class="card" id="oc-card" data-status="${input.status}" role="status" aria-live="polite">
      <div class="brand">${WORDMARK}</div>
      <div class="status" aria-hidden="true">
        <span class="icon icon-pending">${ICON_SPINNER}</span>
        <span class="icon icon-success">${ICON_CHECK}</span>
        <span class="icon icon-error">${ICON_CROSS}</span>
      </div>
      <h1 class="headline" id="oc-headline">${escapeHtml(input.headline)}</h1>
      <p class="message" id="oc-message">${input.message}</p>
      <p class="footnote" id="oc-footnote">${escapeHtml(input.footnote)}</p>
    </main>`
}

function renderDocument(input: { title: string; body: string; script?: string }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>${escapeHtml(input.title)} · YanNexus</title>
    <style>${STYLES}</style>
  </head>
  <body>
    ${input.body}${input.script ? `\n    <script>${input.script}</script>` : ""}
  </body>
</html>`
}

const AUTO_CLOSE_SCRIPT = `setTimeout(function(){try{window.close()}catch(e){}},2500)`

function bootstrapScript(options: BootstrapOptions) {
  return `var PROVIDER=${scriptString(options.provider ?? "")};
var TOKEN_URL=new URL(${scriptString(options.tokenPath)},window.location.origin).href;
(function(){
  var card=document.getElementById("oc-card"),headline=document.getElementById("oc-headline"),message=document.getElementById("oc-message"),footnote=document.getElementById("oc-footnote");
  function fail(){card.dataset.status="error";headline.textContent="Authorization failed";message.textContent=PROVIDER?("YanNexus couldn't finish connecting to "+PROVIDER+"."):"YanNexus couldn't complete authorization.";footnote.textContent="Close this window and try again from YanNexus."}
  function ok(){card.dataset.status="success";headline.textContent="Authorization successful";message.textContent=PROVIDER?("YanNexus is now connected to "+PROVIDER+"."):"YanNexus is now authorized.";footnote.textContent="You can close this window.";setTimeout(function(){try{window.close()}catch(e){}},2500)}
  try{
    var hash=new URLSearchParams((window.location.hash||"").slice(1));
    var search=new URLSearchParams(window.location.search||"");
    var err=hash.get("error")||search.get("error");
    var errDescription=hash.get("error_description")||search.get("error_description");
    var body=err?{error:err,error_description:errDescription||""}:{access_token:hash.get("access_token")||"",expires_in:hash.get("expires_in")||"0",state:hash.get("state")||""};
    fetch(TOKEN_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}).then(function(res){
      if(!res.ok)return res.text().catch(function(){return""}).then(function(t){throw new Error(t||("callback failed ("+res.status+")"))});
      if(err){fail(errDescription||err);return}
      ok();
    }).catch(function(e){fail(String(e&&e.message?e.message:e))});
  }catch(e){fail(String(e&&e.message?e.message:e))}
})()`
}

function scriptString(value: string) {
  return JSON.stringify(value).replaceAll("<", "\\u003c")
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

// Curated subset of OC-2 tokens (packages/ui/src/styles/theme.css). Default is
// light; dark applies via prefers-color-scheme. The [data-theme] selectors let a
// host force a scheme without changing the default.
const LIGHT_VARS = `
    --oc-bg: #f8f8f8;
    --oc-card: #fcfcfc;
    --oc-text-strong: #171717;
    --oc-text-base: #6f6f6f;
    --oc-text-weak: #8f8f8f;
    --oc-border-weak: #e5e5e5;
    --oc-icon-strong: #171717;
    --oc-icon-base: #8f8f8f;
    --oc-icon-weak: #dbdbdb;
    --oc-success: #2dba26;
    --oc-error: #ed4831;
    --oc-shadow: 0 16px 48px -6px rgba(0,0,0,.10), 0 6px 12px -2px rgba(0,0,0,.05), 0 1px 2px rgba(0,0,0,.06);`

const DARK_VARS = `
    --oc-bg: #101010;
    --oc-card: #161616;
    --oc-text-strong: rgba(255,255,255,.936);
    --oc-text-base: rgba(255,255,255,.618);
    --oc-text-weak: rgba(255,255,255,.422);
    --oc-border-weak: #282828;
    --oc-icon-strong: #ededed;
    --oc-icon-base: #7e7e7e;
    --oc-icon-weak: #343434;
    --oc-success: #12c905;
    --oc-error: #fc533a;
    --oc-shadow: 0 16px 48px -6px rgba(0,0,0,.55), 0 6px 12px -2px rgba(0,0,0,.35), 0 1px 2px rgba(0,0,0,.4);`

const STYLES = `
  :root { color-scheme: light dark;${LIGHT_VARS}
    --oc-font-sans: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {${DARK_VARS} } }
  :root[data-theme="dark"] {${DARK_VARS} }
  :root[data-theme="light"] {${LIGHT_VARS} }

  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; }
  body {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: var(--oc-bg);
    color: var(--oc-text-base);
    font-family: var(--oc-font-sans);
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  .card {
    width: min(100%, 28rem);
    padding: 2.25rem 2rem 1.75rem;
    background: var(--oc-card);
    border: 1px solid var(--oc-border-weak);
    border-radius: 14px;
    box-shadow: var(--oc-shadow);
    text-align: center;
  }
  .brand { display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 1.75rem; color: var(--oc-text-strong); font-weight: 600; font-size: 1.0625rem; }
  .logo { width: 32px; height: 32px; border-radius: 8px; }
  .logo-dark { display: none; }
  @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .logo-light { display: none; } :root:not([data-theme="light"]) .logo-dark { display: block; } }
  :root[data-theme="dark"] .logo-light { display: none; }
  :root[data-theme="dark"] .logo-dark { display: block; }
  .status { display: flex; justify-content: center; margin-bottom: 1.125rem; }
  .icon { display: none; line-height: 0; }
  .icon svg { display: block; }
  .card[data-status="pending"] .icon-pending,
  .card[data-status="success"] .icon-success,
  .card[data-status="error"] .icon-error { display: block; }
  .icon-success { color: var(--oc-success); }
  .icon-error { color: var(--oc-error); }
  .icon-pending { color: var(--oc-text-weak); }
  .headline { margin: 0; font-size: 1.1875rem; font-weight: 500; line-height: 1.3; letter-spacing: -0.012em; color: var(--oc-text-strong); }
  .message { margin: 0.5rem 0 0; font-size: 0.9375rem; color: var(--oc-text-base); }
  .footnote { margin: 1.5rem 0 0; font-size: 0.8125rem; color: var(--oc-text-weak); }
  .spinner { animation: oc-spin 0.8s linear infinite; transform-origin: center; }
  @keyframes oc-spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
`

// YanNexus logo (apps/app/public/yannexus-logo-{light,dark}.png in the app
// repo, 96px WebP) and name, swapped with the color scheme.
const WORDMARK = `<img class="logo logo-light" src="data:image/webp;base64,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" alt="" /><img class="logo logo-dark" src="data:image/webp;base64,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" alt="" /><span class="name">YanNexus</span>`

const ICON_CHECK = `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.4 2.4 4.6-5.4" /></svg>`

const ICON_CROSS = `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></svg>`

const ICON_SPINNER = `<svg class="spinner" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9" opacity="0.2" /><path d="M21 12a9 9 0 0 0-9-9" /></svg>`
