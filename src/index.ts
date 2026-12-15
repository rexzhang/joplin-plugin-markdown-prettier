import joplin from "api";
import { ContentScriptType, MenuItemLocation, ToolbarButtonLocation } from "api/types";
import { registerDiffPreviewDialog } from "./diffPreview/dialog";
import { formatCurrentNote } from "./formatNote";
import { isFormatBeforeSyncEnabled, registerSettings } from "./settings";

joplin.plugins.register({
  onStart: async function () {
    await registerSettings();
    await registerDiffPreviewDialog();
    await joplin.contentScripts.register(ContentScriptType.CodeMirrorPlugin, "formatter", "./formatter.js");
    await joplin.commands.register({
      name: "formatNote",
      label: "Format Note",
      iconName: "fas fa-code",
      enabledCondition: "markdownEditorVisible",
      execute: async () => {
        await formatCurrentNote({ allowToast: true });
      },
    });
    await joplin.views.menuItems.create('prettyMarkdown', 'formatNote', MenuItemLocation.Edit, { accelerator: 'Alt+Shift+F' });
    await joplin.views.toolbarButtons.create(
      "prettier-markdown",
      "formatNote",
      ToolbarButtonLocation.EditorToolbar
    );
    await joplin.views.menuItems.create("Format Note", "formatNote", MenuItemLocation.EditorContextMenu);

    let isFormattingBeforeSync = false;
    await joplin.workspace.onSyncStart(async () => {
      if (isFormattingBeforeSync) return;

      isFormattingBeforeSync = true;
      try {
        if (!(await isFormatBeforeSyncEnabled())) return;
        await formatCurrentNote({ allowToast: false });
      } catch (error) {
        console.error("Markdown Prettier: failed to format the current note before sync", error);
      } finally {
        isFormattingBeforeSync = false;
      }
    });
  },
});
