import { applyPromptToCurrentReader } from "./pdfActions";
import {
  authenticateWithCodexDeviceFlow,
  clearCodexAuth,
  launchAuthorizationUrl,
} from "./codexAuth";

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
        try {
          await applyPromptToCurrentReader(userPrompt);
          prompt.showTip("Prompt sent to Codex scaffold.");
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Command failed.";
          prompt.showTip(message);
        }
      },
    },
    {
      name: "Labmate: Connect ChatGPT Pro/Plus",
      label: addon.data.config.addonName,
      callback: async (prompt) => {
        try {
          prompt.showTip("Starting OpenAI device authorization...");
          await authenticateWithCodexDeviceFlow({
            onPrompt: (authPrompt) => {
              const opened = launchAuthorizationUrl(authPrompt.url);
              const message = opened
                ? `Browser opened. If needed, open ${authPrompt.url} and enter code ${authPrompt.code}.`
                : `Open ${authPrompt.url} and enter code ${authPrompt.code}.`;
              prompt.showTip(message);
            },
          });
          prompt.showTip("Connected. Auth saved for future sessions.");
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Authentication failed.";
          prompt.showTip(message);
        }
      },
    },
    {
      name: "Labmate: Disconnect ChatGPT Pro/Plus",
      label: addon.data.config.addonName,
      callback: async (prompt) => {
        clearCodexAuth();
        prompt.showTip("Disconnected and local auth cleared.");
      },
    },
  ]);

  registered = true;
}
