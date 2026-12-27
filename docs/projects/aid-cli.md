---
title: "Ace ID CLI"
description: "Install and use the Ace ID CLI (aid, v2.2.2) to sign in, set up projects, manage apps and OAuth clients, and troubleshoot from your terminal."
---

# Ace ID CLI

**Version 2.2.2.** The CLI manages your Ace Identity apps and projects from the terminal. It ships as a single static binary — a Zig shell over the Rust `aid-core` library — has no Node.js runtime dependency, and is MIT licensed.

The installed command is `aid`. The aliases `ace-id` and `aidc` run the same program.

- **Source:** [github.com/tab-gl/aid-cli](https://github.com/tab-gl/aid-cli)
- **Release notes:** [CHANGELOG.md](https://github.com/tab-gl/aid-cli/blob/master/CHANGELOG.md)
- **Downloads:** [v2.2.2 release](https://github.com/tab-gl/aid-cli/releases/tag/v2.2.2), with a `SHA256SUMS` file
- **Download host:** [dl.ace-base.cc/aid](https://dl.ace-base.cc/aid/install.sh)

npm and crates.io distribution were removed in 2.2.0; the old npm package is no longer the way to install the CLI.

## What you need

- An Ace Identity account. Sign-in uses browser OAuth 2.0 with PKCE, so the CLI never asks for your password.
- One of the supported platforms listed in [Install](#install).

## Quick start

Run these in your project folder:

```bash
aid login                 # opens the browser sign-in
aid whoami                # confirms which account is signed in
aid setup --interactive   # creates or links an app and writes .aid.json
aid test-auth             # checks that the saved session works
aid doctor                # read-only health check
```

If the app already exists in Ace ID, attach it instead of creating one:

```bash
aid link <app_id>
aid sync --dry-run        # preview changes
aid sync                  # apply them
```

Run `aid` with no arguments in an interactive terminal to open the status dashboard and command launcher.

## Install

Pick one method. Every method installs the `aid` command. To install the Ace ID CLI on Linux or macOS, run `curl -fsSL https://dl.ace-base.cc/aid/install.sh | sh`; apt, Homebrew, Scoop, Termux and standalone binaries are below.

```bash
curl -fsSL https://dl.ace-base.cc/aid/install.sh | sh
```

### curl installer (Linux, macOS)

```bash
curl -fsSL https://dl.ace-base.cc/aid/install.sh | sh
```

Installs to `~/.local/bin`. Add `--system` (or run as root) to install to `/usr/local/bin`, and `--version <x.y.z>` to pin a version:

```bash
curl -fsSL https://dl.ace-base.cc/aid/install.sh | sh -s -- --version 2.2.2
```

### apt (Debian, Ubuntu)

```bash
curl -fsSL https://dl.ace-base.cc/apt/ace-base.gpg | sudo tee /etc/apt/keyrings/ace-base.gpg >/dev/null
echo "deb [signed-by=/etc/apt/keyrings/ace-base.gpg] https://dl.ace-base.cc/apt stable main" | sudo tee /etc/apt/sources.list.d/aid.list
sudo apt update && sudo apt install aid
```

The repository carries `amd64`, `arm64` and `armhf` packages and is signed with the `ace-base.gpg` key.

### Termux (Android)

```bash
pkg install aid
```

The Termux package installs the same `aid` binary as the standalone Android assets below.

### Homebrew (macOS, Linux)

```bash
brew install tab-gl/tap/aid
brew upgrade aid          # later updates
```

### Scoop (Windows x86_64)

```powershell
scoop bucket add tab-gl https://github.com/tab-gl/scoop-bucket
scoop install aid
scoop update aid          # later updates
```

### Standalone binary

Download the file for your platform from the [v2.2.2 release](https://github.com/tab-gl/aid-cli/releases/tag/v2.2.2), then verify it against `SHA256SUMS` before you run it. The same files are served from `https://dl.ace-base.cc/aid/v2.2.2/`.

| Platform | Architecture | Asset name |
| --- | --- | --- |
| Linux (glibc) | x86_64 | `aid-x86_64-unknown-linux-gnu` |
| Linux (glibc) | ARM64 | `aid-aarch64-unknown-linux-gnu` |
| Linux (glibc) | ARMv7 | `aid-armv7-unknown-linux-gnueabihf` |
| macOS | Apple Silicon | `aid-aarch64-apple-darwin` |
| macOS | Intel | `aid-x86_64-apple-darwin` |
| Windows | x86_64 | `aid-x86_64-pc-windows-msvc.exe` |
| Android (Termux) | ARM64 | `aid-aarch64-linux-android` |
| Android (Termux) | ARMv7 | `aid-armv7-linux-androideabi` |
| Android (Termux) | x86_64 | `aid-x86_64-linux-android` |

Windows ARM64 is not built yet.

**Linux example:**

```bash
ASSET=aid-x86_64-unknown-linux-gnu
curl -fLO "https://dl.ace-base.cc/aid/v2.2.2/${ASSET}"
curl -fLO "https://dl.ace-base.cc/aid/v2.2.2/SHA256SUMS"
grep "  ${ASSET}$" SHA256SUMS | sha256sum -c -
chmod +x "${ASSET}"
sudo mv "${ASSET}" /usr/local/bin/aid
aid --version
```

On macOS, use `shasum -a 256 -c -` in place of `sha256sum -c -`.

**Android (Termux):** these are command-line programs for Termux, not APK apps. You can install the Termux package with `pkg install aid`, or download the binary directly:

```bash
pkg update && pkg install curl coreutils
curl -fL https://dl.ace-base.cc/aid/v2.2.2/aid-aarch64-linux-android -o "$PREFIX/bin/aid"
chmod +x "$PREFIX/bin/aid"
aid --version
```

Use the ARMv7 or x86_64 asset for other Android devices.

### Shell completions

```bash
aid completions bash > ~/.local/share/bash-completion/completions/aid
aid completions zsh > ~/.zfunc/_aid
aid completions fish > ~/.config/fish/completions/aid.fish
aid completions powershell | Out-String | Invoke-Expression
```

## Commands you will use most

| Command | What it does |
| --- | --- |
| `aid login` / `aid logout` | Sign in or out |
| `aid whoami` | Show the signed-in account |
| `aid setup --interactive` | Guided project setup (`back` and `cancel` work at every prompt) |
| `aid setup --name ... --redirect ... --scope ...` | Non-interactive setup for CI and scripts |
| `aid link <app_id>` | Attach the current project to an existing app |
| `aid sync --dry-run` | Preview config changes, then run `aid sync` to apply |
| `aid apps list` / `aid apps create --name "My App"` | Manage applications |
| `aid clients list` | List OAuth clients |
| `aid sdk status` | Show the declared, installed and pinned `ace-id` SDK versions |
| `aid project list` / `aid project switch` | Work across linked projects |
| `aid config profile list` | List named profiles |
| `aid doctor` | Read-only diagnostics |
| `aid search <keyword>` | Find commands by keyword |
| `aid help` | Show help for any command |

See [Getting Started](https://github.com/tab-gl/aid-cli/blob/master/docs/getting-started.md), the [command reference](/projects/aid-cli-commands) on this site, and the full reference in the repository for every flag.

## Profiles and projects

- **Profiles** keep credentials and settings separate, for example one for development and one for production. Use `aid config profile create`, `aid config profile use <name>`, or set `AIDC_PROFILE=<name>` for a single command.
- **Projects** are local folders linked to an app. `aid setup` and `aid link` register them automatically. `aid project switch <name>` moves between them, and `aid project prune --dry-run` previews removing broken links.

Settings are applied in this order, highest first: explicit environment variables, the active profile, then defaults.

## Where files are stored

- Tokens are saved with owner-only permissions (`0600` on Unix) in your platform configuration directory. Run `aid config path` to see it.
- The CLI never prints access tokens, refresh tokens or client secrets.
- Keep the token files private. Do not commit them to a repository.

## Troubleshooting

Start with a read-only snapshot:

```bash
aid doctor --verbose
aid doctor --report       # secret-safe Markdown to paste into an issue
```

Preview repairs before applying them:

```bash
aid doctor --fix --dry-run
aid doctor --fix          # asks for confirmation in a terminal
```

`doctor --fix` only changes file permissions, removes leftover `*.tmp` files and deletes a corrupt `update-check.json`. It never deletes `tokens.json`. On Windows the POSIX permission repairs report that they are not applicable.

| Error code | What to do |
| --- | --- |
| `AUTH_NOT_SIGNED_IN` / `AUTH_SESSION_EXPIRED` | Run `aid login`. Check the active profile with `aid config profile current`. |
| `NET_REQUEST_FAILED` / `NET_TIMEOUT` | Run `aid network diagnose --timeout 10000`. Proxy passwords are redacted automatically. |
| `CFG_INVALID` / `CFG_INVALID_JSON` | Run `aid config validate --json` to check environment variables, `profiles.json`, proxy URLs and `.aid.json`. |
| `SDK_ERROR` | Run `aid sdk status`. If `sdk_pin` blocks the change, run `aid sdk unpin`, or `aid sdk upgrade --force`. Reinstall with `aid sdk repair`. |
| `UPG_CHECKSUM_MISMATCH` | The downloaded binary or `.aar` did not match its SHA-256. Your existing install was not changed. Download again on a trusted network. |
| `CLI_UNKNOWN_COMMAND` | Run `aid --help`, `aid search <keyword>` or `aid menu`. |

**Corporate networks:** `aid` checks TLS against bundled root certificates. A proxy that re-signs HTTPS traffic with a private certificate authority will fail these checks.

## Upgrading from the older CLI

The Node.js v1 CLI (`ace-id-cli`) is discontinued. Your sign-in carries over, because v1 and v2 use the same token location.

```bash
npm uninstall -g ace-id-cli
curl -fsSL https://dl.ace-base.cc/aid/install.sh | sh
aid migrate status
aid migrate apply --dry-run
aid migrate apply
```

`aid migrate` never overwrites an existing `tokens.json`, refuses symlinks, and copies (does not delete) old config directories. To undo a CLI upgrade, use `aid upgrade --rollback`.

## Related

- [Ace ID SDK](/projects/ace-id-sdk): the libraries your app uses to sign users in
- [Command reference](/projects/aid-cli-commands): every command and global flag
- [Ace ID](/projects/ace-id): the identity platform
- [MIT license](https://github.com/tab-gl/aid-cli/blob/master/LICENSE)
