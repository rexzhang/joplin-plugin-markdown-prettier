import joplin from "api";
import { ToastType } from "api/types";
import { computeCharacterChangeStats, formatCharacterChangeStats } from "./changeStats";
import { confirmFormattingChanges } from "./diffPreview/dialog";
import { formatMarkdown } from "./prettier";
import {
  loadDisplayToastMessages,
  loadPrettierSettings,
  loadShowDiffPreview,
} from "./settings";

export interface FormatCurrentNoteOptions {
  allowToast: boolean;
}

async function showToast(message: string, type: ToastType): Promise<void> {
  await joplin.views.dialogs.showToast({ message, type });
}

export async function formatCurrentNote(options: FormatCurrentNoteOptions): Promise<void> {
  const { allowToast } = options;

  try {
    const content = await joplin.commands.execute("editor.execCommand", {
      name: "getNoteText",
      args: [],
    });
    if (typeof content !== "string") return;

    const formatted = await formatMarkdown(content, await loadPrettierSettings());
    if (formatted === content) {
      if (allowToast && (await loadDisplayToastMessages())) {
        await showToast("No formatting changes needed.", ToastType.Info);
      }
      return;
    }

    if (await loadShowDiffPreview()) {
      const confirmed = await confirmFormattingChanges(content, formatted);
      if (!confirmed) return;
    }

    const updated = await joplin.commands.execute("editor.execCommand", {
      name: "replaceNoteText",
      args: [content, formatted],
    });
    if (updated !== true) {
      console.warn("Markdown Prettier: editor text changed before formatted text could be applied; write skipped.");
      if (allowToast && (await loadDisplayToastMessages())) {
        await showToast("Note changed during formatting; changes were not applied.", ToastType.Info);
      }
      return;
    }

    if (allowToast && (await loadDisplayToastMessages())) {
      const stats = computeCharacterChangeStats(content, formatted);
      await showToast(
        `Markdown formatted. ${formatCharacterChangeStats(stats)}.`,
        ToastType.Success
      );
    }
  } catch (error) {
    console.error("Markdown Prettier: formatting failed; note left unchanged.", error);
    if (allowToast) {
      try {
        if (await loadDisplayToastMessages()) {
          await showToast("Formatting failed. See the log for details.", ToastType.Error);
        }
      } catch {
        // Ignore toast failures so formatting errors remain contained.
      }
    }
  }
}
