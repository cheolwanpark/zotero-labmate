import { getString } from "../utils/locale";

let registered = false;

export function registerPreferencePane() {
  if (registered) {
    return;
  }

  Zotero.PreferencePanes.register({
    pluginID: addon.data.config.addonID,
    src: `${rootURI}content/preferences.xhtml`,
    label: getString("prefs-title"),
    image: `chrome://${addon.data.config.addonRef}/content/icons/favicon.png`,
  });

  registered = true;
}
