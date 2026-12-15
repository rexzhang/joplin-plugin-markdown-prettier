import joplin from "api";
import { ContentScriptType, MenuItemLocation, SettingItemType, ToolbarButtonLocation } from "api/types";

const SETTINGS_SECTION = "markdown-prettier";
const FORMAT_BEFORE_SYNC_SETTING = "format-before-sync";

async function registerSettings() {
  await joplin.settings.registerSection(SETTINGS_SECTION, {
    label: "Markdown Prettier",
    description: "Settings for Markdown Prettier",
    iconName: "fas fa-code",
  });
  await joplin.settings.registerSettings({
    [FORMAT_BEFORE_SYNC_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: false,
      public: true,
      label: "Format current note before sync",
      description: "Automatically format the current note when synchronization starts",
    },
  });
}

async function formatCurrentNote() {
  await joplin.commands.execute("editor.execCommand", { name: "formatNote", args: [] });
}

joplin.plugins.register({
  onStart: async function () {
    await registerSettings();
    await joplin.contentScripts.register(ContentScriptType.CodeMirrorPlugin, "formatter", "./formatter.js");
    await joplin.commands.register({
      name: 'formatNote',
      label: 'Format Note',
      iconName: 'fas fa-code',
      enabledCondition: "markdownEditorVisible",
      execute: async () => {
        await formatCurrentNote();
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
        if (!(await joplin.settings.value(FORMAT_BEFORE_SYNC_SETTING))) return;
        await formatCurrentNote();
      } catch (error) {
        console.error("Markdown Prettier: failed to format the current note before sync", error);
      } finally {
        isFormattingBeforeSync = false;
      }
    });
  },
});
