import { AppArchive } from "../src/app-archive"

// Engine YanNexus không kèm giao diện web của OpenCode (gói app đã xoá): app YanNexus gọi engine qua HTTP API.
export async function buildAppArchive(_channel: string, _version: string, _options?: { skipBuild?: boolean }) {
  return AppArchive.encode([])
}
