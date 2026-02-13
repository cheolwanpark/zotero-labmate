export interface ReaderPromptContext {
  prompt: string;
  tabID?: string;
  itemID?: number;
}

export async function applyPromptToCurrentReader(prompt: string): Promise<void> {
  const context: ReaderPromptContext = {
    prompt,
  };

  ztoolkit.log("applyPromptToCurrentReader scaffold", context);
}
