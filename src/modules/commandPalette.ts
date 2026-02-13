import { applyPromptToCurrentReader } from "./pdfActions";

let registered = false;

export function registerPromptCommands() {
  if (registered) {
    return;
  }

  ztoolkit.Prompt.register([
    {
      name: "Labmate: Ask about current PDF",
      label: addon.data.config.addonName,
      callback: async (prompt) => {
        const userPrompt = prompt.inputNode.value.trim();
        if (!userPrompt) {
          prompt.showTip("Type a prompt to continue.");
          return;
        }

        await applyPromptToCurrentReader(userPrompt);
        prompt.showTip("Command scaffold executed.");
      },
    },
  ]);

  registered = true;
}
