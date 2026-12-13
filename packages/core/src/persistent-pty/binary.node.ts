export const available = true

export async function resolveBinary() {
  return process.env.YANNEXUS_ENGINE_PTY_BIN || "yannexus-pty"
}
