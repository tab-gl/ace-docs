---
title: "Ace ID CLI"
description: "Native Rust command-line interface for Ace Identity, with prebuilt releases for Windows, macOS, Linux and Android Termux."
---

# Ace ID CLI

**Ace ID CLI** (aid) is a native Rust command-line tool for managing Ace Identity applications and OAuth clients, authenticating with OpenID Connect, and configuring local projects.

Version **2.0.0** is a standalone Rust release. It does not require Node.js at runtime and is distributed as prebuilt platform binaries. The v1 Node.js CLI remains on the master branch; v2 is maintained on v2-rust.

- **Source:** [tab-gl/aid-cli](https://github.com/tab-gl/aid-cli/tree/v2-rust)
- **Release:** [v2.0.0](https://github.com/tab-gl/aid-cli/releases/tag/v2.0.0)
- **License:** MIT
- **Rust toolchain:** 1.75 or newer is required only when building from source.

## Install

### macOS

Using Homebrew:

~~~sh
brew tap tab-gl/tap
brew install aid
~~~

### Windows

Using Scoop:

~~~powershell
scoop bucket add tab-gl https://github.com/tab-gl/scoop-bucket
scoop install aid
~~~

### Linux

Download the matching .bin asset from the [v2.0.0 release](https://github.com/tab-gl/aid-cli/releases/tag/v2.0.0), verify its SHA-256 digest against the release's SHA256SUMS file, then install it on your PATH.

For example, on x86_64 Linux:

~~~sh
mkdir -p "$HOME/.local/bin"
curl -fL -o aid.bin https://github.com/tab-gl/aid-cli/releases/download/v2.0.0/aid-x86_64-unknown-linux-gnu.bin
chmod 755 aid.bin
install -m 0755 aid.bin "$HOME/.local/bin/aid"
"$HOME/.local/bin/aid" --version
~~~

Add $HOME/.local/bin to PATH if it is not already present.

### Android (Termux)

The Android assets are command-line ELF binaries for **Termux**, not APKs. In Termux:

~~~sh
pkg update
pkg install curl coreutils
curl -fL https://github.com/tab-gl/aid-cli/releases/download/v2.0.0/aid-aarch64-linux-android.bin -o "$PREFIX/bin/aid"
chmod 755 "$PREFIX/bin/aid"
aid --version
~~~

The release also includes ARMv7 and x86_64 Android builds. Choose the asset matching the device architecture.

## Release assets

All Unix-like release binaries use the .bin suffix. Windows uses .exe.

| Platform | Release asset |
| --- | --- |
| Linux x86_64 | aid-x86_64-unknown-linux-gnu.bin |
| Linux ARM64 | aid-aarch64-unknown-linux-gnu.bin |
| macOS Apple Silicon | aid-aarch64-apple-darwin.bin |
| macOS Intel | aid-x86_64-apple-darwin.bin |
| Windows x86_64 | aid-x86_64-pc-windows-msvc.exe |
| Android Termux ARM64 | aid-aarch64-linux-android.bin |
| Android Termux ARMv7 | aid-armv7-linux-androideabi.bin |
| Android Termux x86_64 | aid-x86_64-linux-android.bin |

The release includes SHA256SUMS. The asset files were renamed to add extensions after publication, so the manifest's original filenames do not match the renamed .bin assets. Compare the downloaded file's SHA-256 digest with the corresponding digest in the manifest manually; sha256sum -c SHA256SUMS will not match those renamed filenames.

## Quick start

~~~sh
aid login
aid setup
aid whoami
aid sync --dry-run
~~~

aid setup uses sensible defaults and is non-interactive by default. Use aid setup --interactive for the guided wizard.

## Common commands

~~~sh
aid login
aid logout
aid whoami
aid test-auth

aid apps list
aid apps create --name "My App"
aid apps get <app-id>
aid apps update <app-id> --name "Production"
aid apps delete <app-id>

aid clients list
aid clients create --name "Web App" --redirect https://example.com/callback
aid clients delete <client-id>

aid link <app-id>
aid sync
aid sync --dry-run
aid version
aid help
~~~

Run aid help for the complete command list and options.

## Authentication and security

The CLI uses OpenID Connect Authorization Code flow with PKCE (S256), validates callback state, binds the local callback server to loopback, and stores session data in the platform configuration directory with restrictive permissions where supported. Authenticated API requests are constrained to the configured issuer and reject unexpected redirects.

Never share access tokens, refresh tokens, client secrets, or local authentication files.

## Supported platforms

The release provides native builds for Linux x86_64 and ARM64, Windows x86_64, and macOS Intel and Apple Silicon. Android ARM64, ARMv7 and x86_64 builds are cross-compiled for Termux. Android binaries are not APKs; device-specific OAuth browser hand-off and filesystem behavior should be tested on the target device.

## Build from source

~~~sh
git clone https://github.com/tab-gl/aid-cli.git
cd aid-cli
git checkout v2-rust
cd rust
cargo build --release
~~~

The resulting executable is target/release/aid. A stable Rust toolchain 1.75 or newer is required. Node.js is not required to build or run the Rust v2 CLI.

## Version history

- **v2.0.0:** Initial Rust release, published independently from the v1 Node.js implementation.

See the [GitHub release notes](https://github.com/tab-gl/aid-cli/releases/tag/v2.0.0) for release details.
