import {
  authenticateWithCodexDeviceFlow,
  clearCodexAuth,
  isCodexAuthenticated,
  launchAuthorizationUrl,
} from "./codexAuth";

const DIALOG_TITLE = "Open Auth Setting";
const STYLE_ID = "labmate-auth-dialog-style";

const OVERVIEW_VIEW_ID = "labmate-auth-overview-view";
const OVERVIEW_STATUS_ID = "labmate-auth-overview-status";
const OVERVIEW_HINT_ID = "labmate-auth-overview-hint";
const OVERVIEW_ACTION_ID = "labmate-auth-overview-action";
const OVERVIEW_CLOSE_ID = "labmate-auth-overview-close";

const GUIDED_VIEW_ID = "labmate-auth-guided-view";
const GUIDED_STEP_ID = "labmate-auth-guided-step";
const GUIDED_STATUS_ID = "labmate-auth-guided-status";
const GUIDED_HINT_ID = "labmate-auth-guided-hint";
const GUIDED_CODE_BOX_ID = "labmate-auth-guided-code-box";
const GUIDED_CODE_ID = "labmate-auth-guided-code";
const GUIDED_OPEN_BROWSER_ID = "labmate-auth-guided-open-browser";
const GUIDED_BACK_ID = "labmate-auth-guided-back";
const GUIDED_CLOSE_ID = "labmate-auth-guided-close";

const AUTHORIZATION_URL = "https://auth.openai.com/codex/device";

const DIALOG_STYLE = `
body {
  margin: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: "Geist", "SF Pro Text", "Segoe UI", sans-serif;
  color: #111111;
  background: #f5f5f5;
}

@media (prefers-color-scheme: dark) {
  body {
    color: #f5f5f5;
    background: #0a0a0a;
  }
}

.labmate-auth-shell {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  padding: 0;
}

.labmate-auth-card {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 10px;
  overflow-y: auto;
}

.labmate-auth-eyebrow {
  margin: 0;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.75px;
  opacity: 0.78;
}

.labmate-auth-title {
  margin: 0;
  font-size: 24px;
  line-height: 1.1;
  letter-spacing: -0.03em;
  font-weight: 560;
}

.labmate-auth-subtitle {
  margin: 0;
  font-size: 12px;
  line-height: 1.35;
  opacity: 0.86;
}

.labmate-auth-status {
  margin: 0;
  width: 100%;
  box-sizing: border-box;
  border-radius: 10px;
  padding: 7px 9px;
  font-size: 13px;
  font-weight: 600;
  border: 1px solid #bfbfbf;
}

.labmate-auth-status[data-tone="neutral"] {
  border-color: #cfcfcf;
  background: #f0f0f0;
}

.labmate-auth-status[data-tone="success"] {
  border-color: #111111;
  background: #111111;
  color: #ffffff;
}

.labmate-auth-status[data-tone="warning"] {
  border-color: #111111;
  background: #e9e9e9;
}

.labmate-auth-status[data-tone="danger"] {
  border-color: #111111;
  background: #ffffff;
}

.labmate-auth-hint {
  margin: 0;
  font-size: 11px;
  line-height: 1.3;
  opacity: 0.88;
  white-space: pre-wrap;
}

.labmate-auth-code-box {
  display: grid;
  gap: 4px;
  border-radius: 10px;
  border: 1px solid #cfcfcf;
  background: #fafafa;
  padding: 7px 9px;
}

@media (prefers-color-scheme: dark) {
  .labmate-auth-status[data-tone="neutral"] {
    border-color: #3f3f46;
    background: #18181b;
  }

  .labmate-auth-status[data-tone="success"] {
    border-color: #f4f4f5;
    background: #f4f4f5;
    color: #111111;
  }

  .labmate-auth-status[data-tone="warning"] {
    border-color: #6b7280;
    background: #18181b;
  }

  .labmate-auth-status[data-tone="danger"] {
    border-color: #f4f4f5;
    background: #111111;
  }

  .labmate-auth-code-box {
    border-color: #3f3f46;
    background: #141414;
  }
}

.labmate-auth-meta-label {
  margin: 0;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  opacity: 0.78;
}

.labmate-auth-code {
  margin: 0;
  font: 600 14px/1.2 "Geist Mono", Menlo, Consolas, monospace;
  letter-spacing: 1px;
  user-select: text;
}

.labmate-auth-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 2px;
}

.labmate-auth-btn {
  appearance: none;
  border-radius: 8px;
  border: 1px solid #111111;
  background: #ffffff;
  color: #111111;
  min-height: 32px;
  padding: 0 14px;
  font: 600 12px/1.2 "Geist", "SF Pro Text", "Segoe UI", sans-serif;
  letter-spacing: 0.01em;
  box-shadow: none;
}

@media (prefers-color-scheme: dark) {
  .labmate-auth-btn {
    border-color: #f4f4f5;
    background: #111111;
    color: #f4f4f5;
  }
}

.labmate-auth-btn:hover:not(:disabled):not(.labmate-auth-btn-primary) {
  background: #f0f0f0;
}

@media (prefers-color-scheme: dark) {
  .labmate-auth-btn:hover:not(:disabled):not(.labmate-auth-btn-primary) {
    background: #1f1f23;
  }
}

.labmate-auth-btn-primary:hover:not(:disabled) {
  background: #222222;
}

@media (prefers-color-scheme: dark) {
  .labmate-auth-btn-primary:hover:not(:disabled) {
    background: #e5e5e5;
  }
}

.labmate-auth-btn:disabled {
  opacity: 0.55;
}

.labmate-auth-btn-primary {
  background: #111111;
  color: #ffffff;
  border-color: #111111;
}

.labmate-auth-btn-danger {
  background: #ffffff;
  color: #111111;
  border-color: #111111;
}

.labmate-auth-btn-secondary {
  background: #ffffff;
}

@media (prefers-color-scheme: dark) {
  .labmate-auth-btn-primary {
    background: #f4f4f5;
    color: #111111;
    border-color: #f4f4f5;
  }

  .labmate-auth-btn-danger {
    background: #111111;
    color: #f4f4f5;
    border-color: #f4f4f5;
  }

  .labmate-auth-btn-secondary {
    background: #111111;
    color: #f4f4f5;
    border-color: #f4f4f5;
  }
}

.labmate-auth-hidden {
  display: none;
}
`;

type StatusTone = "neutral" | "success" | "warning" | "danger";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function openAuthSettingDialog() {
  const existing = addon.data.dialog?.window;
  if (existing && !existing.closed) {
    existing.focus();
    return;
  }

  let connecting = false;
  let currentAuthorizationUrl = AUTHORIZATION_URL;
  let currentCode = "";

  const dialog = new ztoolkit.Dialog(1, 1);

  const getWindow = () => {
    const win = dialog.window;
    if (!win || win.closed) return;
    return win;
  };

  const setText = (id: string, text: string) => {
    const win = getWindow();
    if (!win) return;
    const element = win.document.getElementById(id) as HTMLElement | null;
    if (element) {
      element.textContent = text;
    }
  };

  const setTone = (id: string, tone: StatusTone) => {
    const win = getWindow();
    if (!win) return;
    const element = win.document.getElementById(id) as HTMLElement | null;
    if (element) {
      element.setAttribute("data-tone", tone);
    }
  };

  const setHidden = (id: string, hidden: boolean) => {
    const win = getWindow();
    if (!win) return;
    const element = win.document.getElementById(id);
    if (element) {
      element.classList.toggle("labmate-auth-hidden", hidden);
    }
  };

  const showView = (showOverview: boolean) => {
    setHidden(OVERVIEW_VIEW_ID, !showOverview);
    setHidden(GUIDED_VIEW_ID, showOverview);
  };

  const ensureStyles = () => {
    const win = getWindow();
    if (!win) return;
    if (win.document.getElementById(STYLE_ID)) return;
    if (!win.document.head) return;

    const style = win.document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = DIALOG_STYLE;
    win.document.head.appendChild(style);
  };

  const closeDialog = () => {
    const win = getWindow();
    if (!win) return;
    win.close();
  };

  const syncButtons = () => {
    const win = getWindow();
    if (!win) return;

    const overviewActionBtn = win.document.getElementById(
      OVERVIEW_ACTION_ID,
    ) as HTMLButtonElement | null;
    const openBrowserBtn = win.document.getElementById(
      GUIDED_OPEN_BROWSER_ID,
    ) as HTMLButtonElement | null;
    const backBtn = win.document.getElementById(
      GUIDED_BACK_ID,
    ) as HTMLButtonElement | null;

    if (overviewActionBtn) {
      overviewActionBtn.disabled = connecting;
    }
    if (openBrowserBtn) {
      openBrowserBtn.disabled = !currentAuthorizationUrl;
    }
    if (backBtn) {
      backBtn.disabled = connecting;
    }
  };

  const renderOverview = () => {
    const win = getWindow();
    if (!win) return;

    showView(true);

    const actionBtn = win.document.getElementById(
      OVERVIEW_ACTION_ID,
    ) as HTMLButtonElement | null;
    const connected = isCodexAuthenticated();

    if (connected) {
      setText(OVERVIEW_STATUS_ID, "Connected to ChatGPT Pro/Plus");
      setTone(OVERVIEW_STATUS_ID, "success");
      setText(
        OVERVIEW_HINT_ID,
        "Auth is saved locally and ready for prompt actions.",
      );
      if (actionBtn) {
        actionBtn.textContent = "Disconnect";
        actionBtn.classList.remove("labmate-auth-btn-primary");
        actionBtn.classList.add("labmate-auth-btn-danger");
      }
      syncButtons();
      return;
    }

    setText(OVERVIEW_STATUS_ID, "Not connected");
    setTone(OVERVIEW_STATUS_ID, "neutral");
    setText(OVERVIEW_HINT_ID, "Connect your ChatGPT Pro/Plus account.");
    if (actionBtn) {
      actionBtn.textContent = "Connect";
      actionBtn.classList.remove("labmate-auth-btn-danger");
      actionBtn.classList.add("labmate-auth-btn-primary");
    }
    syncButtons();
  };

  const renderGuidedState = (state: {
    step: string;
    status: string;
    hint: string;
    tone: StatusTone;
    code?: string;
    showCode?: boolean;
  }) => {
    showView(false);

    setText(GUIDED_STEP_ID, state.step);
    setText(GUIDED_STATUS_ID, state.status);
    setTone(GUIDED_STATUS_ID, state.tone);
    setText(GUIDED_HINT_ID, state.hint);
    setText(GUIDED_CODE_ID, state.code ?? "");

    setHidden(GUIDED_CODE_BOX_ID, !state.showCode);

    syncButtons();
  };

  const startAuth = async () => {
    if (connecting) return;

    connecting = true;
    currentAuthorizationUrl = AUTHORIZATION_URL;
    currentCode = "";

    renderGuidedState({
      step: "Step 1 of 3",
      status: "Preparing sign-in",
      hint: "Requesting one-time device code...",
      tone: "warning",
      showCode: false,
    });

    try {
      await authenticateWithCodexDeviceFlow({
        onPrompt: (prompt) => {
          currentAuthorizationUrl = prompt.url;
          currentCode = prompt.code;
          const opened = launchAuthorizationUrl(prompt.url);

          renderGuidedState({
            step: "Step 2 of 3",
            status: "Enter the one-time code",
            hint: opened
              ? "Browser opened. Enter this code to continue."
              : "Open auth.openai.com/codex/device and enter this code.",
            tone: "warning",
            code: prompt.code,
            showCode: true,
          });
        },
      });

      renderGuidedState({
        step: "Step 3 of 3",
        status: "Connected successfully",
        hint: "Returning to status...",
        tone: "success",
        code: currentCode,
        showCode: Boolean(currentCode),
      });

      await sleep(700);
      connecting = false;
      renderOverview();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Authentication failed.";
      connecting = false;

      renderGuidedState({
        step: "Step 3 of 3",
        status: "Could not complete sign-in",
        hint: `${message}\nUse Back and try Connect again.`,
        tone: "danger",
        code: currentCode,
        showCode: Boolean(currentCode),
      });
    }
  };

  const handleOverviewAction = () => {
    if (connecting) return;

    if (isCodexAuthenticated()) {
      clearCodexAuth();
      renderOverview();
      return;
    }

    void startAuth();
  };

  const openBrowser = () => {
    if (!currentAuthorizationUrl) return;
    const opened = launchAuthorizationUrl(currentAuthorizationUrl);
    if (!opened) {
      setText(
        GUIDED_HINT_ID,
        "Could not open browser. Open auth.openai.com/codex/device and enter the code.",
      );
    }
  };

  const backToOverview = () => {
    if (connecting) return;
    renderOverview();
  };

  dialog
    .addCell(0, 0, {
      tag: "div",
      namespace: "html",
      classList: ["labmate-auth-shell"],
      children: [
        {
          tag: "section",
          namespace: "html",
          id: OVERVIEW_VIEW_ID,
          classList: ["labmate-auth-card"],
          children: [
            {
              tag: "p",
              namespace: "html",
              classList: ["labmate-auth-eyebrow"],
              properties: { innerHTML: "Auth Setting" },
            },
            {
              tag: "h2",
              namespace: "html",
              classList: ["labmate-auth-title"],
              properties: { innerHTML: "Labmate" },
            },
            {
              tag: "p",
              namespace: "html",
              classList: ["labmate-auth-subtitle"],
              properties: {
                innerHTML: "Manage your ChatGPT Pro/Plus connection.",
              },
            },
            {
              tag: "p",
              namespace: "html",
              id: OVERVIEW_STATUS_ID,
              classList: ["labmate-auth-status"],
              attributes: {
                "data-tone": "neutral",
              },
              properties: { innerHTML: "Not connected" },
            },
            {
              tag: "p",
              namespace: "html",
              id: OVERVIEW_HINT_ID,
              classList: ["labmate-auth-hint"],
              properties: {
                innerHTML: "Connect your ChatGPT Pro/Plus account.",
              },
            },
            {
              tag: "div",
              namespace: "html",
              classList: ["labmate-auth-actions"],
              children: [
                {
                  tag: "button",
                  namespace: "html",
                  id: OVERVIEW_ACTION_ID,
                  classList: ["labmate-auth-btn", "labmate-auth-btn-primary"],
                  attributes: {
                    type: "button",
                  },
                  listeners: [
                    {
                      type: "click",
                      listener: () => {
                        handleOverviewAction();
                      },
                    },
                  ],
                  properties: { innerHTML: "Connect" },
                },
                {
                  tag: "button",
                  namespace: "html",
                  id: OVERVIEW_CLOSE_ID,
                  classList: ["labmate-auth-btn", "labmate-auth-btn-secondary"],
                  attributes: {
                    type: "button",
                  },
                  listeners: [
                    {
                      type: "click",
                      listener: () => {
                        closeDialog();
                      },
                    },
                  ],
                  properties: { innerHTML: "Close" },
                },
              ],
            },
          ],
        },
        {
          tag: "section",
          namespace: "html",
          id: GUIDED_VIEW_ID,
          classList: ["labmate-auth-card", "labmate-auth-hidden"],
          children: [
            {
              tag: "p",
              namespace: "html",
              classList: ["labmate-auth-eyebrow"],
              properties: { innerHTML: "Guided Sign-in" },
            },
            {
              tag: "h2",
              namespace: "html",
              classList: ["labmate-auth-title"],
              properties: { innerHTML: "Connect" },
            },
            {
              tag: "p",
              namespace: "html",
              id: GUIDED_STEP_ID,
              classList: ["labmate-auth-subtitle"],
              properties: { innerHTML: "Step 1 of 3" },
            },
            {
              tag: "p",
              namespace: "html",
              id: GUIDED_STATUS_ID,
              classList: ["labmate-auth-status"],
              attributes: {
                "data-tone": "warning",
              },
              properties: { innerHTML: "Preparing sign-in" },
            },
            {
              tag: "p",
              namespace: "html",
              id: GUIDED_HINT_ID,
              classList: ["labmate-auth-hint"],
              properties: {
                innerHTML: "Requesting one-time device code...",
              },
            },
            {
              tag: "div",
              namespace: "html",
              id: GUIDED_CODE_BOX_ID,
              classList: ["labmate-auth-code-box", "labmate-auth-hidden"],
              children: [
                {
                  tag: "p",
                  namespace: "html",
                  classList: ["labmate-auth-meta-label"],
                  properties: { innerHTML: "One-time code" },
                },
                {
                  tag: "code",
                  namespace: "html",
                  id: GUIDED_CODE_ID,
                  classList: ["labmate-auth-code"],
                  properties: { innerHTML: "" },
                },
              ],
            },
            {
              tag: "div",
              namespace: "html",
              classList: ["labmate-auth-actions"],
              children: [
                {
                  tag: "button",
                  namespace: "html",
                  id: GUIDED_OPEN_BROWSER_ID,
                  classList: ["labmate-auth-btn", "labmate-auth-btn-primary"],
                  attributes: {
                    type: "button",
                  },
                  listeners: [
                    {
                      type: "click",
                      listener: () => {
                        openBrowser();
                      },
                    },
                  ],
                  properties: { innerHTML: "Open Browser" },
                },
                {
                  tag: "button",
                  namespace: "html",
                  id: GUIDED_BACK_ID,
                  classList: ["labmate-auth-btn", "labmate-auth-btn-secondary"],
                  attributes: {
                    type: "button",
                  },
                  listeners: [
                    {
                      type: "click",
                      listener: () => {
                        backToOverview();
                      },
                    },
                  ],
                  properties: { innerHTML: "Back" },
                },
                {
                  tag: "button",
                  namespace: "html",
                  id: GUIDED_CLOSE_ID,
                  classList: ["labmate-auth-btn", "labmate-auth-btn-secondary"],
                  attributes: {
                    type: "button",
                  },
                  listeners: [
                    {
                      type: "click",
                      listener: () => {
                        closeDialog();
                      },
                    },
                  ],
                  properties: { innerHTML: "Close" },
                },
              ],
            },
          ],
        },
      ],
    })
    .setDialogData({
      loadCallback: () => {
        ensureStyles();
        renderOverview();
      },
      unloadCallback: () => {
        if (addon.data.dialog === dialog) {
          addon.data.dialog = undefined;
        }
      },
    })
    .open(DIALOG_TITLE, {
      centerscreen: true,
      fitContent: false,
      width: 540,
      height: 280,
      resizable: false,
    });

  addon.data.dialog = dialog;
}
