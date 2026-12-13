import { createHash } from "node:crypto"
import { access, readFile } from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"
import { binaryFor } from "@yannexus/pty"

export type YannexusPtyAsset = {
  readonly source: string
  readonly version: string
  readonly sha256: string
}

type Target = {
  readonly platform: string
  readonly arch: string
  readonly libc?: "glibc" | "musl"
}

const core = createRequire(path.resolve(import.meta.dirname, "../../core/package.json"))

// The daemon is built from packages/process-daemon with cargo into @yannexus/pty's dist/<target>/ (release workflow
// job `pty`), or supplied for the host target through YANNEXUS_ENGINE_PTY_BIN.
export async function resolveYannexusPty(target: Target): Promise<YannexusPtyAsset | undefined> {
  const built = binaryFor(target.platform, target.arch, target.libc)
  if (!built) return undefined

  const local = process.env.YANNEXUS_ENGINE_PTY_BIN
  if (local && (target.platform !== process.platform || target.arch !== process.arch))
    throw new Error("YANNEXUS_ENGINE_PTY_BIN can only be embedded in a build for the current platform and architecture")
  const source = local ? path.resolve(local) : built
  await access(source).catch(() => {
    throw new Error(
      `Missing yannexus-pty for ${target.platform}-${target.arch}${target.libc ? `-${target.libc}` : ""}: ${source}. ` +
        "Build it with cargo in packages/process-daemon and copy it there, or set YANNEXUS_ENGINE_PTY_BIN.",
    )
  })
  const manifest: unknown = local
    ? { version: "local" }
    : JSON.parse(await readFile(core.resolve("@yannexus/pty/package.json"), "utf8"))
  if (!manifest || typeof manifest !== "object" || !("version" in manifest) || typeof manifest.version !== "string")
    throw new Error("Invalid package metadata for @yannexus/pty")

  return {
    source,
    version: manifest.version,
    sha256: createHash("sha256")
      .update(await readFile(source))
      .digest("hex"),
  }
}
