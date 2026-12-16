---
title: "Ace ID CLI"
description: "Meet Ace ID CLI, a simple command-line project for managing your Ace Identity apps from Windows, macOS, Linux, and Android Termux."
---

# Ace ID CLI

**A simple way to manage your Ace Identity projects from your terminal.**

Ace ID CLI is a tool made by The Ace Base. It lets developers work with their Ace Identity account without having to open the dashboard for every task.

You can sign in, view and manage your applications, manage OAuth clients, and connect your local project to an app. It is built with Rust and is available as a ready-to-use download for supported devices.

## What is this project?

Ace ID CLI is part of the Ace ID project family. While the Ace ID SDK helps developers add sign-in features to their own apps, the CLI helps them manage the apps and settings connected to Ace Identity.

Think of it as a small helper that works in your terminal. Instead of clicking through the dashboard to do every task, you can type a command and get it done.

## What can you do with it?

- **Sign in:** Connect the CLI to your Ace Identity account.
- **Manage apps:** View, create, update, and delete your applications.
- **Manage clients:** View and manage the OAuth clients your apps use.
- **Connect a project:** Link a local project to an Ace Identity app.
- **Sync settings:** Keep local project settings in sync. Preview changes first with dry-run mode.
- **Check your account:** See which account is currently signed in.

## Who is it for?

Ace ID CLI is made for developers who use Ace Identity and prefer working in a terminal. You do not need to know Rust to use it. Rust is the language used to build the tool, not something you need to learn before running it.

## Get started

Choose the instructions for your device.

### npm or Cargo (any platform)

~~~sh
npm install -g @tab-gl/aid-cli
# or, with Rust 1.88 or newer:
cargo install aid-cli --locked
~~~

Both install the `aid` command, plus the `ace-id` and `aidc` aliases.

### macOS

Install with Homebrew:

~~~sh
brew tap tab-gl/tap
brew install aid
~~~

### Windows

Install with Scoop:

~~~powershell
scoop bucket add tab-gl https://github.com/tab-gl/scoop-bucket
scoop install aid
~~~

### Linux

Download the Linux file that matches your device from the [v2.1.0 release](https://github.com/tab-gl/aid-cli/releases/tag/v2.1.0).

For most 64-bit Intel or AMD Linux computers, run:

~~~sh
mkdir -p "$HOME/.local/bin"
curl -fL -o aid https://github.com/tab-gl/aid-cli/releases/download/v2.1.0/aid-x86_64-unknown-linux-gnu
chmod 755 aid
install -m 0755 aid "$HOME/.local/bin/aid"
"$HOME/.local/bin/aid" --version
~~~

If your terminal cannot find aid afterwards, add $HOME/.local/bin to your PATH.

### Android with Termux

You can also use Ace ID CLI on Android through the [Termux](https://termux.dev/) app. These downloads are command-line programs for Termux, not Android APK apps.

Open Termux and run:

~~~sh
pkg update
pkg install curl coreutils
curl -fL https://github.com/tab-gl/aid-cli/releases/download/v2.1.0/aid-aarch64-linux-android -o "$PREFIX/bin/aid"
chmod 755 "$PREFIX/bin/aid"
aid --version
~~~

This command is for ARM64 Android devices. Other Android builds are available in the release for ARMv7 and x86_64 devices.

## Your first commands

After installing, you can start with these:

~~~sh
aid login
aid setup
aid whoami
~~~

- aid login opens the sign-in process.
- aid setup helps prepare the project with default settings.
- aid whoami shows which account is signed in.

To see all available commands, run:

~~~sh
aid help
~~~

## Useful commands

| Command | What it does |
| --- | --- |
| `aid login` | Sign in to your account |
| `aid logout` | Sign out |
| `aid whoami` | Show the signed-in account |
| `aid apps list` | Show your applications |
| `aid apps create --name "My App"` | Create an application |
| `aid clients list` | Show your OAuth clients |
| `aid link <app-id>` | Connect the current project to an app |
| `aid sync --dry-run` | Preview sync changes without applying them |
| `aid doctor --offline` | Run read-only diagnostics |
| `aid config profile list` | List named configuration profiles |
| `aid project list` | List registered projects |
| `aid migrate status` | Check for legacy CLI and SDK leftovers |
| `aid help` | Show command help |

## Downloads

Ace ID CLI is available for these platforms:

| Device | Download |
| --- | --- |
| Linux 64-bit (Intel/AMD) | `aid-x86_64-unknown-linux-gnu` |
| Linux ARM64 | `aid-aarch64-unknown-linux-gnu` |
| Linux ARMv7 | `aid-armv7-unknown-linux-gnueabihf` |
| macOS Apple Silicon | `aid-aarch64-apple-darwin` |
| macOS Intel | `aid-x86_64-apple-darwin` |
| Windows 64-bit | `aid-x86_64-pc-windows-msvc.exe` |
| Windows ARM64 | `aid-aarch64-pc-windows-msvc.exe` |
| Android Termux ARM64 | `aid-aarch64-linux-android` |
| Android Termux ARMv7 | `aid-armv7-linux-androideabi` |
| Android Termux x86_64 | `aid-x86_64-linux-android` |

Each release also publishes a `SHA256SUMS` file for verifying downloads. [See all downloads on GitHub](https://github.com/tab-gl/aid-cli/releases/tag/v2.1.0).

## Is it safe?

The CLI uses a secure sign-in process called OpenID Connect with PKCE. In simple terms, it lets you sign in through the identity provider without asking you to paste your account password into the terminal.

Keep your access tokens, refresh tokens, client secrets, and local sign-in files private. Do not share them with anyone.

## Do I need Node.js or Rust?

No. You can download and run the prebuilt CLI without installing Node.js or Rust.

You only need Rust 1.88 or newer if you want to build the CLI yourself from its source code.

## Project links

- **Source code:** [GitHub repository](https://github.com/tab-gl/aid-cli)
- **Downloads:** [Ace ID CLI v2.1.0](https://github.com/tab-gl/aid-cli/releases/tag/v2.1.0)
- **npm:** [@tab-gl/aid-cli](https://www.npmjs.com/package/@tab-gl/aid-cli)
- **crates.io:** [aid-cli](https://crates.io/crates/aid-cli)
- **Homebrew:** [tab-gl/homebrew-tap](https://github.com/tab-gl/homebrew-tap)
- **Scoop:** [tab-gl/scoop-bucket](https://github.com/tab-gl/scoop-bucket)
- **License:** MIT

## Project history

The first version of Ace ID CLI was built with Node.js (`ace-id` on npm). That version is discontinued and its source has been removed from the repository. The supported CLI is the Rust version, which now lives on the default branch under `rust/`. Its release history is in the [changelog](https://github.com/tab-gl/aid-cli/blob/master/CHANGELOG.md).

If you used the old CLI, run `aid migrate status` to find legacy binaries, config directories, and `ace-id-sdk` references. The Ace ID SDK npm package is now named `ace-id`.

The CLI is an independent developer tool in the Ace ID project family. It is not the Ace ID SDK.
