// Build YanNexus Engine.
//
//   bun run build:engine                  # chỉ nền tảng của máy đang chạy
//   bun run build:engine --all            # đủ mọi nền tảng (build chéo từ một máy)
//   YANNEXUS_ENGINE_VERSION=2.2.6-yannexus.2 bun run build:engine
//
// Script build bên dưới đọc phiên bản từ biến môi trường cũ; file này chỉ
// chuyển tên biến để người dùng không phải biết tên đó.
const version = process.env.YANNEXUS_ENGINE_VERSION?.trim() || "2.2.6-yannexus.1"
const all = process.argv.includes("--all")
const rest = process.argv.slice(2).filter((arg) => arg !== "--all")

const child = Bun.spawn(["bun", "run", "script/build.ts", ...(all ? [] : ["--single"]), ...rest], {
  cwd: new URL("../packages/cli/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"),
  env: { ...process.env, OPENCODE_VERSION: version },
  stdio: ["inherit", "inherit", "inherit"],
})
process.exit(await child.exited)
