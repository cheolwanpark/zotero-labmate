import { getCodexHeaders } from "./codexAuth";

export interface ReaderPromptContext {
  prompt: string;
  tabID?: string;
  itemID?: number;
  hasAuth: boolean;
}

export async function applyPromptToCurrentReader(
  prompt: string,
): Promise<void> {
  const headers = await getCodexHeaders();
  if (!headers) {
    throw new Error(
      "ChatGPT Pro/Plus is not connected. Use 'Labmate: Connect ChatGPT Pro/Plus' first.",
    );
  }

  const context: ReaderPromptContext = {
    prompt,
    hasAuth: true,
  };

  ztoolkit.log("applyPromptToCurrentReader scaffold", context);
}
