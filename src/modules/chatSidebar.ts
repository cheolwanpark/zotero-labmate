import { getLocaleID } from "../utils/locale";

const CHAT_SECTION_ID = "labmate-chat";
let registered = false;

export function registerChatSidebarSection() {
  if (registered) {
    return;
  }

  Zotero.ItemPaneManager.registerSection({
    paneID: CHAT_SECTION_ID,
    pluginID: addon.data.config.addonID,
    header: {
      l10nID: getLocaleID("item-section-example2-head-text"),
      l10nArgs: '{"status":"Boilerplate"}',
      icon: "chrome://zotero/skin/16/universal/book.svg",
    },
    sidenav: {
      l10nID: getLocaleID("item-section-example2-sidenav-tooltip"),
      icon: "chrome://zotero/skin/20/universal/save.svg",
    },
    bodyXHTML:
      '<html:div id="labmate-chat-root" style="padding: 12px;">Chat sidebar mount point</html:div>',
    onRender: ({ body, tabType, setEnabled, setSectionSummary }) => {
      setEnabled(tabType === "reader" || tabType === "library");
      setSectionSummary("UI scaffold ready");
      const root = body.querySelector("#labmate-chat-root") as HTMLElement | null;
      if (root) {
        root.textContent = "Labmate chat sidebar boilerplate loaded.";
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
