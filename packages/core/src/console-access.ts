export * as ConsoleAccess from "./console-access.js"

import type { Credential } from "./credential.js"

export const defaultServer = "https://opencode.ai/console"

/**
 * The OpenCode Console a credential signed in to. Engine YanNexus không có cách kết nối Console
 * (đã gỡ nhà cung cấp opencode), nên phần này chỉ chạy với credential nhập tay.
 */
export function server(value: Credential.Value) {
  return typeof value.metadata?.server === "string" ? value.metadata.server : defaultServer
}

/** Authenticates a Console request as the credential's member, in the workspace the sign-in chose. */
export function headers(value: Credential.Key | Credential.OAuth): Record<string, string> {
  const orgID = value.metadata?.orgID
  return {
    authorization: `Bearer ${value.type === "oauth" ? value.access : value.key}`,
    ...(typeof orgID === "string" ? { "x-org-id": orgID } : {}),
  }
}
