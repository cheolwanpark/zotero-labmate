import { getLocaleID } from "../utils/locale";
import {
  authenticateWithCodexDeviceFlow,
  clearCodexAuth,
  isCodexAuthenticated,
  launchAuthorizationUrl,
} from "./codexAuth";

const CHAT_SECTION_ID = "labmate-chat";
let registered = false;

function renderAuthPanel(
  root: HTMLElement,
  setSectionSummary: (summary: string) => void,
) {
  const connected = isCodexAuthenticated();
  root.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:8px;">
      <div id="labmate-codex-status" style="font-weight:600;">
        ${connected ? "Connected to ChatGPT Pro/Plus" : "Not connected"}
      </div>
      <div id="labmate-codex-hint" style="font-size:12px; opacity:0.8; white-space:pre-wrap;">
        ${connected ? "Saved auth found. You can use prompts right away." : "Authenticate once to reuse Codex auth in future sessions."}
      </div>
      <div style="display:flex; gap:8px;">
        <button id="labmate-codex-connect" type="button">Connect</button>
        <button id="labmate-codex-disconnect" type="button" ${connected ? "" : "disabled"}>Disconnect</button>
      </div>
    </div>
  `;

  const statusEl = root.querySelector(
    "#labmate-codex-status",
  ) as HTMLElement | null;
  const hintEl = root.querySelector(
    "#labmate-codex-hint",
  ) as HTMLElement | null;
  const connectBtn = root.querySelector(
    "#labmate-codex-connect",
  ) as HTMLButtonElement | null;
  const disconnectBtn = root.querySelector(
    "#labmate-codex-disconnect",
  ) as HTMLButtonElement | null;

  setSectionSummary(connected ? "Codex connected" : "Codex disconnected");

  connectBtn?.addEventListener("click", async () => {
    if (!statusEl || !hintEl || !disconnectBtn) return;
    connectBtn.disabled = true;
    disconnectBtn.disabled = true;
    statusEl.textContent = "Starting authorization...";
    hintEl.textContent = "";

    try {
      await authenticateWithCodexDeviceFlow({
        onPrompt: (prompt) => {
          const opened = launchAuthorizationUrl(prompt.url);
          statusEl.textContent = "Waiting for authorization...";
          hintEl.textContent = opened
            ? `Browser opened. If needed, open ${prompt.url} and enter code ${prompt.code}.`
            : `Open ${prompt.url} and enter code ${prompt.code}.`;
        },
      });
      statusEl.textContent = "Connected to ChatGPT Pro/Plus";
      hintEl.textContent = "Auth saved locally and will be reused.";
      disconnectBtn.disabled = false;
      setSectionSummary("Codex connected");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Authentication failed.";
      statusEl.textContent = "Connection failed";
      hintEl.textContent = message;
      setSectionSummary("Codex disconnected");
    } finally {
      connectBtn.disabled = false;
    }
  });

  disconnectBtn?.addEventListener("click", () => {
    clearCodexAuth();
    renderAuthPanel(root, setSectionSummary);
  });
}

export function registerChatSidebarSection() {
  if (registered) {
    return;
  }

  Zotero.ItemPaneManager.registerSection({
    paneID: CHAT_SECTION_ID,
    pluginID: addon.data.config.addonID,
    header: {
      l10nID: getLocaleID("item-section-example2-head-text"),
      l10nArgs: '{"status":"Codex"}',
      icon: "chrome://zotero/skin/16/universal/book.svg",
    },
    sidenav: {
      l10nID: getLocaleID("item-section-example2-sidenav-tooltip"),
      icon: "chrome://zotero/skin/20/universal/save.svg",
    },
    bodyXHTML:
      '<html:div id="labmate-chat-root" style="padding: 12px;"></html:div>',
    onRender: ({ body, tabType, setEnabled, setSectionSummary }) => {
      setEnabled(tabType === "reader" || tabType === "library");
      const root = body.querySelector(
        "#labmate-chat-root",
      ) as HTMLElement | null;
      if (root) {
        renderAuthPanel(root, setSectionSummary);
      }
    },
  });

  registered = true;
}

export function unregisterChatSidebarSection() {
  if (!registered) {
    return;
  }

  Zotero.ItemPaneManager.unregisterSection(CHAT_SECTION_ID);
  registered = false;
}
