import { openAuthSettingDialog } from "./authDialog";

let registered = false;

export function registerPromptCommands() {
  if (registered) {
    return;
  }

  ztoolkit.Prompt.register([
    {
      name: "Open Auth Setting",
      label: addon.data.config.addonName,
      callback: async (prompt) => {
        openAuthSettingDialog();
        prompt.showTip("Auth settings dialog opened.");
      },
    },
  ]);

  registered = true;
}
