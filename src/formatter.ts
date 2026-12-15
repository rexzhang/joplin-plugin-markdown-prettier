import type { Editor } from "codemirror";
import type { CodeMirrorControl, ContentScriptContext, MarkdownEditorContentScriptModule } from "api/types";

type LegacyCodeMirror = {
  defineExtension(name: "getNoteText", callback: (this: Editor) => string): void;
  defineExtension(
    name: "replaceNoteText",
    callback: (this: Editor, expectedText: string, newText: string) => boolean
  ): void;
};

type EditorWrapper = CodeMirrorControl | LegacyCodeMirror;

type LineColumn = {
  line: number;
  ch: number;
};

function toLineColumn(content: string, offset: number): LineColumn {
  const lines = content.slice(0, offset).split("\n");
  return { line: lines.length, ch: lines[lines.length - 1].length };
}

function fromLineColumn(content: string, position: LineColumn): number {
  const lines = content.split("\n");
  const line = Math.min(Math.max(position.line, 1), lines.length);
  let offset = 0;
  for (let i = 0; i < line - 1; i++) {
    offset += lines[i].length + 1;
  }
  return offset + Math.min(Math.max(position.ch, 0), lines[line - 1].length);
}

function registerCodeMirror6Commands(controller: CodeMirrorControl) {
  controller.registerCommand("getNoteText", () => controller.editor.state.doc.toString());
  controller.registerCommand("replaceNoteText", (expectedText: unknown, newText: unknown) => {
    if (typeof expectedText !== "string" || typeof newText !== "string") return false;

    const view = controller.editor;
    const state = view.state;
    const current = state.doc.toString();
    if (current !== expectedText || current === newText) return false;

    const selection = state.selection.main;
    const anchor = toLineColumn(current, selection.anchor);
    const head = toLineColumn(current, selection.head);

    view.dispatch({
      changes: { from: 0, to: state.doc.length, insert: newText },
      selection: {
        anchor: fromLineColumn(newText, anchor),
        head: fromLineColumn(newText, head),
      },
    });
    return true;
  });
}

function registerCodeMirror5Commands(CodeMirror: LegacyCodeMirror) {
  CodeMirror.defineExtension("getNoteText", function (this: Editor) {
    return this.getDoc().getValue();
  });

  CodeMirror.defineExtension(
    "replaceNoteText",
    function (this: Editor, expectedText: string, newText: string) {
      if (typeof expectedText !== "string" || typeof newText !== "string") return false;

      const doc = this.getDoc();
      const current = doc.getValue();
      if (current !== expectedText || current === newText) return false;

      const cursor = this.getCursor();
      const lines = current.split("\n");
      this.replaceRange(
        newText,
        { line: 0, ch: 0 },
        { line: lines.length - 1, ch: lines[lines.length - 1].length }
      );
      this.setCursor(cursor);
      return true;
    }
  );
}

export default function (_context: ContentScriptContext): MarkdownEditorContentScriptModule {
  return {
    plugin: (codeMirrorWrapper: EditorWrapper) => {
      if ("cm6" in codeMirrorWrapper) {
        registerCodeMirror6Commands(codeMirrorWrapper);
      } else {
        registerCodeMirror5Commands(codeMirrorWrapper);
      }
    },
  };
}
