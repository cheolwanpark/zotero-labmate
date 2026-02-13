import { getLocaleID } from "../utils/locale";
import { isCodexAuthenticated } from "./codexAuth";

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
        ${connected ? "Saved auth found. You can use prompts right away." : "Run 'Open Auth Setting' from Command Palette to start device-code authentication."}
      </div>
    </div>
  `;

  setSectionSummary(connected ? "Codex connected" : "Codex disconnected");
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
