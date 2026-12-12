# YanNexus Engine

Engine chạy agent của YanNexus: nhận yêu cầu từ app qua HTTP, gọi mô hình AI, chạy công cụ (đọc/sửa file, lệnh, MCP, skill) trong workspace của người dùng và lưu lịch sử chat.

Engine được app YanNexus khởi động và quản lý; người dùng không cần chạy tay.

## Workspace dùng `.yannexus`

Mọi file cấu hình của agent trong một workspace nằm trong thư mục `.yannexus/`:

| Đường dẫn | Nội dung |
|---|---|
| `.yannexus/yannexus.json` (hoặc `yannexus.jsonc`) | Cấu hình dự án |
| `.yannexus/skills/<tên>/SKILL.md` | Skill |
| `.yannexus/agents/` | Agent |
| `.yannexus/commands/` | Lệnh |
| `.yannexus/plugins/` | Plugin |

Thư mục `~/.yannexus` ở thư mục home là dữ liệu riêng của app YanNexus, không bao giờ được coi là cấu hình dự án.

## Dữ liệu của engine

Engine lưu dữ liệu trong thư mục `yannexus` bên trong các thư mục dữ liệu chuẩn của hệ điều hành (theo `XDG_DATA_HOME`, `XDG_CONFIG_HOME`, `XDG_CACHE_HOME`, `XDG_STATE_HOME` khi có). App YanNexus đặt các biến này để mọi dữ liệu nằm trong thư mục dữ liệu của app.

Cấu hình hệ thống (dùng cho máy do tổ chức quản lý):

| Hệ điều hành | Thư mục |
|---|---|
| Windows | `%ProgramData%\yannexus` |
| macOS | `/Library/Application Support/yannexus` |
| Linux | `/etc/yannexus` |

## Build

Cần [Bun](https://bun.sh) **1.4.4** trở lên.

```bash
bun install
bun run build:engine
```

Binary nằm trong `packages/cli/dist/cli-<nền tảng>/bin/`. Đặt phiên bản khi build:

```bash
YANNEXUS_ENGINE_VERSION=2.2.6-yannexus.2 bun run build:engine
```

`bun run build:engine` chỉ build cho nền tảng của máy đang chạy; thêm `--all` để build mọi nền tảng. `bun run package:engine` đóng gói các bản đã build vào `release/` kèm `SHA512SUMS`.

## Build bản phát hành trên Windows

`script/release.ps1` cài gói, build, đóng gói, kiểm tra `SHA512SUMS` và chạy thử binary Windows:

```powershell
.\script\release.ps1                                   # Windows x64
.\script\release.ps1 -Version 2.2.6-yannexus.2 -All    # mọi nền tảng
.\script\release.ps1 -Version 2.2.6-yannexus.2 -Tag    # build, kiểm tra rồi gắn tag để GitHub phát hành
```

Dùng Bun riêng: `-Bun <đường dẫn bun.exe>` hoặc biến `YANNEXUS_BUN`. File phát hành nằm trong `release\`.

## Phát hành

Binary cho từng nền tảng được đính kèm trong [GitHub Releases](https://github.com/yanteams/Yannexus-Engine/releases), kèm file `SHA512SUMS` để app kiểm tra trước khi dùng. Bản đã phát hành không bao giờ bị thay file; bản mới luôn có tag mới.

## Giấy phép

MIT. Xem [LICENSE](LICENSE).
