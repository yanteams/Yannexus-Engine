import { createRequire } from "node:module"

declare const YANNEXUS_ENGINE_LIBC: string | undefined

// Lazy: on workerd import.meta.url is undefined and the watcher is never
// loaded, so createRequire must not run at module scope.
export default function load() {
  const require = createRequire(import.meta.url)
  const libc = typeof YANNEXUS_ENGINE_LIBC === "undefined" ? undefined : YANNEXUS_ENGINE_LIBC
  return require(
    process.env.YANNEXUS_ENGINE_PARCEL_WATCHER_PATH ??
      `@parcel/watcher-${process.platform}-${process.arch}${process.platform === "linux" ? `-${libc || "glibc"}` : ""}`,
  )
}
