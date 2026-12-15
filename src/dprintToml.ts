import fs from "node:fs/promises";
import path from "node:path";
import { createFromBuffer, type Formatter } from "@dprint/formatter";

let formatterPromise: Promise<Formatter> | undefined;

function formatterOptions(options: { printWidth?: number; tabWidth?: number; useTabs?: boolean }) {
  return {
    lineWidth: options.printWidth,
    indentWidth: options.tabWidth,
    useTabs: options.useTabs,
    // Prettier normalizes the final Markdown line endings; emitting CRLF here would double the CR.
    newLineKind: "lf",
  } as const;
}

async function getFormatter(options: { printWidth?: number; tabWidth?: number; useTabs?: boolean }) {
  formatterPromise ??= fs
    .readFile(path.join(__dirname, "dprint-toml.wasm"))
    .then((wasm) => createFromBuffer(wasm));
  const formatter = await formatterPromise;
  formatter.setConfig(formatterOptions(options), {});
  return formatter;
}

const tomlPlugin = {
  languages: [{ name: "TOML", parsers: ["toml"], extensions: [".toml"] }],
  parsers: {
    toml: {
      astFormat: "dprint-toml",
      locStart: () => 0,
      locEnd: (node: string) => node.length,
      parse: async (
        text: string,
        options: {
          printWidth?: number;
          tabWidth?: number;
          useTabs?: boolean;
        }
      ) => {
        const formatter = await getFormatter(options);
        return formatter.formatText({ filePath: "stdin.toml", fileText: text });
      },
    },
  },
  printers: {
    "dprint-toml": {
      print: ({ node }: { node: string }) => node,
    },
  },
};

export default tomlPlugin;
