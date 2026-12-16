---
name: lumiverse-update-guard
description: Add or audit the shared Lumiverse update warning in a Spindle extension. Use for capability-based startup checks, one attributed dialog across extensions, Lumiverse Desktop and local Android APK instructions, animated server update or staging guides, and startup crash notices.
---

# Lumiverse update guard

Work in the selected extension's directory. The bundled implementation requires
`account-scoped-rpc-pool-v1` at level 1. It blocks normal startup when the
worker lacks the feature. It never changes the server branch.

## Inspect the extension

- Read `spindle.json`, the build configuration, the worker entry, and the frontend setup and teardown. Follow source imports back from generated bundles. Check for an existing guard and for handlers using `lv_host_check` or `lv_host_support`.
- Use the feature the extension actually needs. For a different capability, verify its key, level and runtime against the target Spindle API. Verify that switching to staging would actually help before reusing this wording and guide. A version or branch label alone cannot establish support.
- Look for an older popup that compares the host version with `minimum_lumiverse_version`. Remove the popup, its message type and the check behind it, along with tests that only cover them. It can open on top of the shared dialog, and telling the user only to update leaves people on main stuck. Keep version details used for logs or diagnostics, and keep the manifest field.
- The bundled files use AGPL-3.0-only, inherited from LumiCache. Keep [the license](LICENSE) with copies. If the project's licensing choice conflicts or is unclear, flag it before copying and offer a plan.

## Integrate

For a worker started by module evaluation and a frontend exporting synchronous
`setup(ctx)` with optional cleanup, run the helper from the extension root.
Replace both example paths with the actual source files. It needs Node.js 18+
or Bun. The first command reports the plan. Use the second for a requested implementation.

```sh
node "${CLAUDE_SKILL_DIR}/scripts/scaffold.mjs" src/backend.ts src/frontend.ts
node "${CLAUDE_SKILL_DIR}/scripts/scaffold.mjs" src/backend.ts src/frontend.ts --write
```

1. Point the build inputs at `src/lumiverse-update/host-backend.ts` and `src/lumiverse-update/host-frontend.ts`. Preserve output paths and existing flags. Bundle the worker's conditional import into the delivered worker. Check browser and worker targets, DOM typings, top-level await, and the installed Spindle types. The helper only creates source files and a license.
2. Keep the real worker behind the capability check. Retain the authenticated probe responder even when blocked. Reply to the sender and originating session. Ignore probes in any catch-all application handler. Never read a user ID from the message body.
3. Move frontend startup side effects inside setup. Pass the guarded context into the original mount and return the guard's cleanup. If the entry has async setup, other exports, a framework adapter or an earlier check, adapt the wrappers and test the lifecycle. For a backend-only project, provide a small frontend with `checkHost(ctx, () => {})` and a matching manifest entry if the user wants the dialog. A frontend-only project needs a worker to check this worker-only capability.
4. Keep the shared `data-lv-staging-guide` marker, open shadow root and `.others` list. Use `ctx.manifest.name` and text nodes. The first extension owns the dialog. Other participants add their names while it is open. Each independent document has its own dialog. Reuse this marker only for the same remediation.
5. Only if the feature is missing, use the worker's `spindle.version.getBranch()` to choose instructions. Send only `main`, `staging` or `null` in the scoped reply. Show the switching guide on main and the update guide on staging. For custom, detached, unavailable or timed-out metadata, offer both guides with updating selected. Keep the [shared animation code](assets/staging-guide.ts) in the frontend. The [update video](assets/Lumiverse-update.mp4), [switching video](assets/Lumiverse-staging.mp4) and [offline preview](assets/preview.html) are optional demonstration files.
6. In the frontend, give `window.__LUMIVERSE_ANDROID_LOCAL__ === true` precedence over branch guidance. This [native startup marker](https://github.com/prolix-oc/Lumiverse-AndroidApp/blob/main/android/tauri/src-tauri/src/frontend-startup.js) identifies an embedded server. Show the [APK update steps](https://github.com/prolix-oc/Lumiverse-AndroidApp#nightly-apks) and hide both server videos. Keep this choice local to the document. Android clients on remote servers and mobile browsers still follow the server branch. The marker only affects presentation.
7. When the capability is missing, `hasDesktopServer()` reads `backend.distribution` from `/api/v1/system/info`. Show the Desktop steps for `bundled` servers outside Android, whatever the branch. The packaged server has no runner, so its Operator update controls are disabled. It updates from the tray menu under **Desktop Updates**. Desktop windows showing a git checkout or a remote source server keep the branch guides. If the request fails, fall back to the branch guides.
8. Keep the worker's import inside its `try` block and send the failure in the probe reply. Spindle reports a worker as running even when its entry throws, so without this the extension disappears with no explanation. The frontend opens a **Failed to start** dialog for a backend error or a throwing mount, and a **Not responding** dialog after ten unanswered probes, about a minute. The second closes when the worker answers. These dialogs belong to one extension and never join the shared update dialog.

For manual integration, adapt [the worker](assets/host-backend.ts),
[the frontend](assets/host-frontend.ts), and [the modal and handshake](assets/host-update.ts).
Do not fall back to global RPC. Passing this check does not migrate RPC code.
Verify that endpoints, delayed notifications, permission probes and cleanup
run under the originating authenticated account when the extension uses them.

## Verify

- Run the project's relevant checks. With a mock worker, test both a missing capability on a high version and the feature present on a low version. Only the latter may start the real backend. Check sender and session routing.
- Verify both known branches, an arbitrary branch, a rejected lookup and a stalled lookup. Supported builds should never need the branch lookup. Switching guides in the unknown case must reset playback and replace the written steps.
- Test the same missing feature with the local APK flag set and absent. Only local hosting should show **Check for app updates** and the nightly wait message. Verify the shared warning still lists each extension once.
- Mock `/api/v1/system/info` as `bundled` on Windows, `bundled` on Android, `source`, without a distribution, and failing. Only the first should show **Check for Desktop Updates**.
- Throw from the real backend, then from the frontend mount. Each should open one **Failed to start** dialog with the error and mount nothing. Delay the worker past a minute and check that **Not responding** appears, then closes once it answers.
- In a browser, load two independently bundled copies with different manifest names. Expect one dialog, the first name in its title, and the other once in the list. Try a repeated name, dismissal, narrow screens, playback, seeking, written steps and keyboard controls.
- Confirm that startup messages reach mounted listeners once. Unload before a delayed reply and check that nothing mounts. A disconnected worker must not be reported as a missing capability or a confirmed crash.
- Load an unsupported host and confirm the shared dialog is the only update prompt the extension opens.
- Report changed inputs, any untested paths and whether verification used a fixture or a live host. Use simulated branch changes for testing.
