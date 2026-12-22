import type { Editor } from "codemirror";
import type { CodeMirrorControl, ContentScriptContext, MarkdownEditorContentScriptModule } from "api/types";
import { diffMain, diffText1, diffText2, diffXIndex, type Diff } from "diff-match-patch-es";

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

type SelectionOffsets = {
  anchor: number;
  head: number;
};

type CodeMirrorViewModule = {
  EditorView?: {
    scrollIntoView?: (position: number, options: { y: "center" }) => unknown;
  };
};

const DIFF_TIMEOUT_SECONDS = 0.5;
const SCROLL_POSITION_MARGIN = 20;

function normalizeLineEndings(text: string): string {
  return text.replace(/\r\n?/g, "\n");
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

function mapSelectionOffsets(
  oldText: string,
  newText: string,
  selection: SelectionOffsets
): SelectionOffsets {
  const normalizedOldText = normalizeLineEndings(oldText);
  const normalizedNewText = normalizeLineEndings(newText);
  const fallback = (): SelectionOffsets => ({
    anchor: fromLineColumn(normalizedNewText, toLineColumn(normalizedOldText, selection.anchor)),
    head: fromLineColumn(normalizedNewText, toLineColumn(normalizedOldText, selection.head)),
  });

  try {
    const diffs: Diff[] = diffMain(normalizedOldText, normalizedNewText, {
      diffTimeout: DIFF_TIMEOUT_SECONDS,
    });
    if (diffText1(diffs) !== normalizedOldText || diffText2(diffs) !== normalizedNewText) {
      return fallback();
    }

    const mapOffset = (offset: number): number => {
      const oldOffset = Math.min(Math.max(offset, 0), normalizedOldText.length);
      const newOffset = diffXIndex(diffs, oldOffset);
      return Math.min(Math.max(newOffset, 0), normalizedNewText.length);
    };
    return {
      anchor: mapOffset(selection.anchor),
      head: mapOffset(selection.head),
    };
  } catch {
    return fallback();
  }
}

function createCodeMirror6ScrollEffect(position: number): unknown | null {
  try {
    const codeMirrorView = require("@codemirror/view") as CodeMirrorViewModule;
    const scrollIntoView = codeMirrorView.EditorView?.scrollIntoView;
    if (typeof scrollIntoView !== "function") return null;
    return scrollIntoView(position, { y: "center" });
  } catch {
    return null;
  }
}

function registerCodeMirror6Commands(controller: CodeMirrorControl) {
  controller.registerCommand("getNoteText", () => controller.editor.state.doc.toString());
  controller.registerCommand("replaceNoteText", (expectedText: unknown, newText: unknown) => {
    if (typeof expectedText !== "string" || typeof newText !== "string") return false;

    const view = controller.editor;
    const state = view.state;
    const current = state.doc.toString();
    if (current !== expectedText || current === newText) return false;

    const mappedSelection = mapSelectionOffsets(current, newText, state.selection.main);
    const scrollEffect = createCodeMirror6ScrollEffect(mappedSelection.head);

    view.dispatch({
      changes: { from: 0, to: state.doc.length, insert: newText },
      selection: mappedSelection,
      ...(scrollEffect ? { effects: scrollEffect } : { scrollIntoView: true }),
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

      const selection: SelectionOffsets = {
        anchor: doc.indexFromPos(this.getCursor("anchor")),
        head: doc.indexFromPos(this.getCursor("head")),
      };
      const mappedSelection = mapSelectionOffsets(current, newText, selection);
      const lines = normalizeLineEndings(current).split("\n");

      this.operation(() => {
        this.replaceRange(
          newText,
          { line: 0, ch: 0 },
          { line: lines.length - 1, ch: lines[lines.length - 1].length }
        );
        this.setSelection(
          doc.posFromIndex(mappedSelection.anchor),
          doc.posFromIndex(mappedSelection.head),
          { scroll: false }
        );
      });
      this.scrollIntoView(doc.posFromIndex(mappedSelection.head), SCROLL_POSITION_MARGIN);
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
