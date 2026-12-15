import type { Editor } from "codemirror";
import type { CodeMirrorControl, ContentScriptContext, MarkdownEditorContentScriptModule } from "api/types";
import * as prettier from "prettier/standalone";
import * as markdown from "prettier/plugins/markdown";

type LegacyCodeMirror = {
  defineExtension(name: string, callback: (this: Editor) => Promise<void>): void;
};

type EditorWrapper = CodeMirrorControl | LegacyCodeMirror;

type LineColumn = {
  line: number;
  ch: number;
};

async function formatMarkdown(content: string): Promise<string> {
  return prettier.format(content, {
    parser: "markdown",
    tabWidth: 2,
    plugins: [markdown],
  });
}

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

function registerCodeMirror6Command(controller: CodeMirrorControl) {
  controller.registerCommand("formatNote", async () => {
    const view = controller.editor;
    const state = view.state;
    const content = state.doc.toString();
    const cursor = toLineColumn(content, state.selection.main.head);
    const formatted = await formatMarkdown(content);

    if (view.state !== state || formatted === content) return;

    view.dispatch({
      changes: { from: 0, to: state.doc.length, insert: formatted },
      selection: { anchor: fromLineColumn(formatted, cursor) },
    });
  });
}

function registerCodeMirror5Command(CodeMirror: LegacyCodeMirror) {
  CodeMirror.defineExtension("formatNote", async function (this: Editor) {
    const cursor = this.getCursor();
    const doc = this.getDoc();
    const content = doc.getValue();
    const formatted = await formatMarkdown(content);

    if (doc.getValue() !== content) return;

    const lines = content.split("\n");
    this.replaceRange(
      formatted,
      { line: 0, ch: 0 },
      { line: lines.length - 1, ch: lines[lines.length - 1].length }
    );
    this.setCursor(cursor);
  });
}

export default function (_context: ContentScriptContext): MarkdownEditorContentScriptModule {
  return {
    plugin: (codeMirrorWrapper: EditorWrapper) => {
      if ("cm6" in codeMirrorWrapper) {
        registerCodeMirror6Command(codeMirrorWrapper);
      } else {
        registerCodeMirror5Command(codeMirrorWrapper);
      }
    },
  };
}
