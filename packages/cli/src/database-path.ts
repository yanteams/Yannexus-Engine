import path from "node:path"
import { YANNEXUS_ENGINE_CHANNEL } from "./version"

export function databasePath(data: string) {
  const filename =
    process.env.YANNEXUS_ENGINE_DB ??
    (["latest", "dev", "beta", "next", "prod"].includes(YANNEXUS_ENGINE_CHANNEL) ||
    process.env.YANNEXUS_ENGINE_DISABLE_CHANNEL_DB === "1" ||
    process.env.YANNEXUS_ENGINE_DISABLE_CHANNEL_DB === "true"
      ? "opencode.db"
      : `opencode-${YANNEXUS_ENGINE_CHANNEL.replace(/[^a-zA-Z0-9._-]/g, "-")}.db`)
  return filename === ":memory:" ? filename : path.resolve(data, filename)
}
