# Lumiverse Update Guard

A Claude Code skill for developers building Lumiverse Spindle extensions. It adds a startup check and a shared dialog with instructions for the server’s branch, Lumiverse Desktop or the locally hosted Android app. It also tells the user when the extension itself crashes on startup.

[Download the skill ZIP](https://github.com/AMousePad/lumiverse-update-guard/releases/latest/download/lumiverse-update-guard.zip) · [Update Lumiverse (28s)](https://github.com/AMousePad/lumiverse-update-guard/releases/latest/download/Lumiverse-update.mp4) · [Switch to staging (24s)](https://github.com/AMousePad/lumiverse-update-guard/releases/latest/download/Lumiverse-staging.mp4)

## Install in Claude Code

1. Extract the skill ZIP into `~/.claude/skills/` for personal use or `.claude/skills/` in an extension repository for project use.
2. Check that the extracted folder contains `lumiverse-update-guard/SKILL.md`.
3. Open Claude Code in your extension directory and run `/lumiverse-update-guard`.

To try the dialog before integrating it, open [assets/preview.html](assets/preview.html) locally in a browser. Dismiss the example, change **Simulated branch** or select **Local Android APK** or **Lumiverse Desktop**, and choose **Three extensions** to see how multiple requests share one dialog. **Startup crash** shows the crash notice. The demo runs offline and leaves your server unchanged.

<img src="preview.png" width="600" alt="One update dialog for three example extensions, with the staging guide and written instructions">

## How it works

The worker checks for `account-scoped-rpc-pool-v1` at level 1. It loads the extension backend only when the feature is available. The frontend waits for the worker’s answer before starting the extension.

When the feature is missing, the first participating extension opens a dialog under its manifest name. Other participating extensions on that page add their names to the open dialog. The worker asks Spindle for the server branch only to choose the instructions.

| Installation | Guide |
| --- | --- |
| Android app hosting on this device | Check for an APK update or wait for the next nightly |
| Lumiverse Desktop with its built-in server | Update from the tray menu under **Desktop Updates** |
| `main` | Switch to staging |
| `staging` | Check for updates, apply the update and restart |
| Custom or unknown | Update first, with a choice to view the staging guide |

The [Android app](https://github.com/prolix-oc/Lumiverse-AndroidApp#nightly-apks) can also connect to a remote server. In that case, the server’s branch determines which guide appears. A Desktop window connected to a git checkout, or to a remote server running from one, also follows the server’s branch.

Both server guides warn the owner about the restart. The skill never installs an APK, updates the server or switches branches itself.

If the extension’s backend or frontend throws while starting, the user sees a **Failed to start** dialog with the error. If the backend stays silent for about a minute, a **Not responding** dialog appears and closes when it recovers.

## Integration notes

- The helper targets a worker that starts on import and a frontend that exports a synchronous `setup(ctx)`. It supports Node.js 18+ or Bun. Run it without `--write` to see the plan first.
- The helper creates files under `src/lumiverse-update/` and protects existing edits. Point your build at the generated worker and frontend entry points. Keep the output paths your manifest expects.
- Remove any older minimum-version popup when you add the guard. It can cover the shared dialog.
- The dialog draws both animations locally. The standalone videos and preview can stay out of your extension bundle.
- This guard checks host support. Extensions that use shared RPC still need to register endpoints, publish updates and clean up under the originating account.

See [SKILL.md](SKILL.md) for the integration steps and verification checklist.

## License

[AGPL-3.0-only](LICENSE). The bundled implementation comes from [LumiCache](https://github.com/AMousePad/LumiCache).
