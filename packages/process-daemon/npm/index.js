import { existsSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const dist = fileURLToPath(new URL("./dist", import.meta.url))

// Layout: dist/<platform>-<arch>[-gnu|-musl]/yannexus-pty[.exe], filled by cargo builds (see README "Engine release").
export function binaryFor(platform, arch, libc) {
  if (platform !== "darwin" && platform !== "linux" && platform !== "win32") return undefined
  if (arch !== "arm64" && arch !== "x64") return undefined
  const suffix = [platform, arch, platform === "linux" ? (libc === "musl" ? "musl" : "gnu") : undefined]
    .filter(Boolean)
    .join("-")
  return path.join(dist, suffix, platform === "win32" ? "yannexus-pty.exe" : "yannexus-pty")
}

const libc = process.platform === "linux" && !process.report.getReport().header.glibcVersionRuntime ? "musl" : "gnu"
const current = binaryFor(process.platform, process.arch, libc)

/** The daemon for the current platform, when it has been built into dist/. */
export const binaryPath = current && existsSync(current) ? current : undefined
