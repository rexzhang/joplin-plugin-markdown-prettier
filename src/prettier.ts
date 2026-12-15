import * as prettier from "prettier/standalone";
import * as markdown from "prettier/plugins/markdown";

export type ProseWrap = "preserve" | "always" | "never";
export type EndOfLine = "lf" | "crlf" | "cr" | "auto";

export interface PrettierSettings {
  printWidth: number;
  proseWrap: ProseWrap;
  tabWidth: number;
  useTabs: boolean;
  endOfLine: EndOfLine;
}

export const DEFAULT_PRETTIER_SETTINGS: PrettierSettings = {
  printWidth: 80,
  proseWrap: "preserve",
  tabWidth: 2,
  useTabs: false,
  endOfLine: "lf",
};

export async function formatMarkdown(
  content: string,
  settings: PrettierSettings
): Promise<string> {
  return prettier.format(content, {
    parser: "markdown",
    plugins: [markdown],
    ...settings,
  });
}
