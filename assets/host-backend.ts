declare const spindle: import("lumiverse-spindle-types").SpindleAPI;

// Only the worker receives the account-scoped RPC capability.
const supported = (spindle.host?.capabilities?.["account-scoped-rpc-pool-v1"] ?? 0) >= 1;
if (supported) await import("./backend");
else spindle.log.error("Error! Please update your Lumiverse build. If you are up to date but still getting this error, you are on the wrong branch! Please switch to the staging branch of Lumiverse. You can do this in your operator settings menu. See the discord for help.");

spindle.onFrontendMessage((raw, userId, session) => {
  if (!userId || (raw as { type?: unknown } | null)?.type !== "lv_host_check") return;
  spindle.sendToFrontend({ type: "lv_host_support", supported }, userId, session ? { frontendSessionId: session } : undefined);
});

export {};
