import joplin from "api";
import type { ViewHandle } from "api/types";
import { computeCharacterChangeStats, formatCharacterChangeStats } from "../changeStats";
import { computeLineDiff } from "./lineDiff";
import { renderDiffPreviewHtml } from "./render";

const DIALOG_ID = "markdownPrettierDiffPreview";
const APPLY_BUTTON_ID = "ok";

let dialogHandle: ViewHandle | null = null;

export async function registerDiffPreviewDialog(): Promise<void> {
  try {
    const handle = await joplin.views.dialogs.create(DIALOG_ID);
    await joplin.views.dialogs.addScript(handle, "./diffPreview/styles.css");
    await joplin.views.dialogs.setButtons(handle, [
      { id: APPLY_BUTTON_ID, title: "Apply" },
      { id: "cancel", title: "Cancel" },
    ]);
    await joplin.views.dialogs.setFitToContent(handle, false);
    dialogHandle = handle;
  } catch (error) {
    console.error("Markdown Prettier: could not create the diff preview dialog.", error);
  }
}

export async function confirmFormattingChanges(
  oldText: string,
  newText: string
): Promise<boolean> {
  if (!dialogHandle) throw new Error("Diff preview dialog is not available.");

  const html = renderDiffPreviewHtml({
    hunks: computeLineDiff(oldText, newText),
    summary: formatCharacterChangeStats(computeCharacterChangeStats(oldText, newText)),
  });
  await joplin.views.dialogs.setHtml(dialogHandle, html);

  const result = await joplin.views.dialogs.open(dialogHandle);
  return result.id === APPLY_BUTTON_ID;
}
