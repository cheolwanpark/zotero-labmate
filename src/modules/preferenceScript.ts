import { config } from "../../package.json";

export async function registerPrefsScripts(win: Window) {
  const enableCheckbox = win.document.querySelector(
    `#zotero-prefpane-${config.addonRef}-enable`,
  ) as XUL.Checkbox | null;

  const modelInput = win.document.querySelector(
    `#zotero-prefpane-${config.addonRef}-input`,
  ) as HTMLInputElement | null;

  enableCheckbox?.addEventListener("command", () => {
    ztoolkit.log("Preference updated: enable", enableCheckbox.checked);
  });

  modelInput?.addEventListener("change", () => {
    ztoolkit.log("Preference updated: input", modelInput.value);
  });
}
