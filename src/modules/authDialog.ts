import {
  authenticateWithCodexDeviceFlow,
  clearCodexAuth,
  isCodexAuthenticated,
  launchAuthorizationUrl,
} from "./codexAuth";

const DIALOG_TITLE = "Open Auth Setting";
const STATUS_ID = "labmate-auth-status";
const HINT_ID = "labmate-auth-hint";
const CODE_ID = "labmate-auth-code";
const CONNECT_ID = "labmate-auth-connect";
const DISCONNECT_ID = "labmate-auth-disconnect";

export function openAuthSettingDialog() {
  const existing = addon.data.dialog?.window;
  if (existing && !existing.closed) {
    existing.focus();
    return;
  }

  let connecting = false;

  const dialog = new ztoolkit.Dialog(7, 1);

  const getWindow = () => {
    const win = dialog.window;
    if (!win || win.closed) return;
    return win;
  };

  const setState = (status: string, hint: string, code = "") => {
    const win = getWindow();
    if (!win) return;

    const statusEl = win.document.getElementById(
      STATUS_ID,
    ) as HTMLElement | null;
    const hintEl = win.document.getElementById(HINT_ID) as HTMLElement | null;
    const codeEl = win.document.getElementById(CODE_ID) as HTMLElement | null;

    if (statusEl) statusEl.textContent = status;
    if (hintEl) hintEl.textContent = hint;
    if (codeEl) codeEl.textContent = code;
  };

  const syncButtons = () => {
    const win = getWindow();
    if (!win) return;

    const connectBtn = win.document.getElementById(
      CONNECT_ID,
    ) as HTMLButtonElement | null;
    const disconnectBtn = win.document.getElementById(
      DISCONNECT_ID,
    ) as HTMLButtonElement | null;

    if (connectBtn) connectBtn.disabled = connecting;
    if (disconnectBtn)
      disconnectBtn.disabled = connecting || !isCodexAuthenticated();
  };

  const renderConnectedState = () => {
    const connected = isCodexAuthenticated();
    if (connected) {
      setState(
        "Connected to ChatGPT Pro/Plus",
        "Saved auth found. You can use prompts right away.",
      );
      syncButtons();
      return;
    }

    setState(
      "Not connected",
      "Use device-code auth to connect your ChatGPT Pro/Plus account.",
    );
    syncButtons();
  };

  const startAuth = async () => {
    if (connecting) return;

    connecting = true;
    setState("Starting authorization...", "Requesting device code...");
    syncButtons();

    try {
      await authenticateWithCodexDeviceFlow({
        onPrompt: (prompt) => {
          const opened = launchAuthorizationUrl(prompt.url);
          setState(
            "Waiting for authorization...",
            opened
              ? `Browser opened. If needed, open ${prompt.url} and enter the code below.`
              : `Open ${prompt.url} and enter the code below.`,
            prompt.code,
          );
        },
      });

      setState(
        "Connected to ChatGPT Pro/Plus",
        "Auth saved locally and will be reused in future sessions.",
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Authentication failed.";
      setState("Connection failed", message);
    } finally {
      connecting = false;
      syncButtons();
    }
  };

  const disconnect = () => {
    clearCodexAuth();
    renderConnectedState();
  };

  dialog
    .addCell(0, 0, {
      tag: "h2",
      namespace: "html",
      properties: { innerHTML: "Labmate Authentication" },
    })
    .addCell(1, 0, {
      tag: "div",
      namespace: "html",
      id: STATUS_ID,
      styles: {
        fontWeight: "600",
      },
      properties: { innerHTML: "Not connected" },
    })
    .addCell(2, 0, {
      tag: "div",
      namespace: "html",
      id: HINT_ID,
      styles: {
        fontSize: "12px",
        opacity: "0.85",
        maxWidth: "420px",
        whiteSpace: "pre-wrap",
      },
      properties: {
        innerHTML:
          "Use device-code auth to connect your ChatGPT Pro/Plus account.",
      },
    })
    .addCell(3, 0, {
      tag: "code",
      namespace: "html",
      id: CODE_ID,
      styles: {
        display: "block",
        minHeight: "20px",
        fontSize: "13px",
        userSelect: "text",
      },
      properties: { innerHTML: "" },
    })
    .addCell(
      4,
      0,
      {
        tag: "button",
        namespace: "html",
        id: CONNECT_ID,
        attributes: {
          type: "button",
        },
        listeners: [
          {
            type: "click",
            listener: () => {
              void startAuth();
            },
          },
        ],
        properties: { innerHTML: "Connect with Device Code" },
        styles: {
          width: "220px",
          padding: "6px 10px",
        },
      },
      false,
    )
    .addCell(
      5,
      0,
      {
        tag: "button",
        namespace: "html",
        id: DISCONNECT_ID,
        attributes: {
          type: "button",
        },
        listeners: [
          {
            type: "click",
            listener: () => {
              disconnect();
            },
          },
        ],
        properties: { innerHTML: "Disconnect" },
        styles: {
          width: "220px",
          padding: "6px 10px",
        },
      },
      false,
    )
    .addButton("Close", "cancel")
    .setDialogData({
      loadCallback: () => {
        renderConnectedState();
      },
      unloadCallback: () => {
        if (addon.data.dialog === dialog) {
          addon.data.dialog = undefined;
        }
      },
    })
    .open(DIALOG_TITLE);

  addon.data.dialog = dialog;
  renderConnectedState();
}
