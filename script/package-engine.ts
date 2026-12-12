// Đóng gói binary đã build thành file phát hành.
//
//   bun run package:engine
//
// Với mỗi packages/cli/dist/cli-<nền tảng>/bin/<binary>: đổi tên binary thành
// yannexus-engine(.exe), đóng thành release/yannexus-engine-<nền tảng>.tar.gz
// (kèm LICENSE, giấy phép MIT bắt buộc đi cùng bản phân phối), rồi ghi
// release/SHA512SUMS. Một định dạng (.tar.gz) cho mọi nền tảng.
import { $ } from "bun"
import { createHash } from "node:crypto"
import { cp, mkdir, readdir, readFile, rm } from "node:fs/promises"
import path from "node:path"

const root = path.resolve(import.meta.dir, "..")
const dist = path.join(root, "packages", "cli", "dist")
const out = path.join(root, "release")
const staging = path.join(out, ".staging")

await rm(out, { recursive: true, force: true })
await mkdir(staging, { recursive: true })

const targets = (await readdir(dist, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && entry.name.startsWith("cli-"))
  .map((entry) => entry.name)
  .sort()
if (targets.length === 0) throw new Error(`Không có bản build nào trong ${dist}. Chạy bun run build:engine trước.`)

const sums: string[] = []
for (const target of targets) {
  const bin = path.join(dist, target, "bin")
  const built = (await readdir(bin)).find((name) => /^[^.]+(\.exe)?$/.test(name))
  if (!built) throw new Error(`Không thấy binary trong ${bin}`)
  const platform = target.slice("cli-".length)
  const binaryName = built.endsWith(".exe") ? "yannexus-engine.exe" : "yannexus-engine"
  const folder = path.join(staging, platform)
  await mkdir(folder, { recursive: true })
  await cp(path.join(bin, built), path.join(folder, binaryName))
  await cp(path.join(root, "LICENSE"), path.join(folder, "LICENSE"))
  const archive = `yannexus-engine-${platform}.tar.gz`
  // Chạy trong thư mục của bản, đường dẫn tương đối: GNU tar trên Windows hiểu "E:" là máy chủ từ xa.
  await $`tar -czf ../../${archive} ${binaryName} LICENSE`.cwd(folder).quiet()
  const hash = createHash("sha512").update(await readFile(path.join(out, archive))).digest("hex")
  sums.push(`${hash}  ${archive}`)
  console.log(`${archive}  ${binaryName}`)
}

await rm(staging, { recursive: true, force: true })
await Bun.write(path.join(out, "SHA512SUMS"), sums.join("\n") + "\n")
console.log(`${targets.length} bản → ${out}`)
