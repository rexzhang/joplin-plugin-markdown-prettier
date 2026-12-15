import * as prettier from "prettier/standalone";
import * as babel from "prettier/plugins/babel";
import * as estree from "prettier/plugins/estree";
import * as graphql from "prettier/plugins/graphql";
import * as html from "prettier/plugins/html";
import * as markdown from "prettier/plugins/markdown";
import * as postcss from "prettier/plugins/postcss";
import * as typescript from "prettier/plugins/typescript";
import * as yaml from "prettier/plugins/yaml";

export type ProseWrap = "preserve" | "always" | "never";
export type EndOfLine = "lf" | "crlf" | "cr" | "auto";

export interface EmbeddedLanguageGroups {
  javascript: boolean;
  css: boolean;
  html: boolean;
  yamlGraphql: boolean;
  markdown: boolean;
}

export interface PrettierSettings {
  printWidth: number;
  proseWrap: ProseWrap;
  tabWidth: number;
  useTabs: boolean;
  endOfLine: EndOfLine;
  embeddedLanguages: EmbeddedLanguageGroups;
}

export const DEFAULT_PRETTIER_SETTINGS: PrettierSettings = {
  printWidth: 80,
  proseWrap: "preserve",
  tabWidth: 2,
  useTabs: false,
  endOfLine: "lf",
  embeddedLanguages: {
    javascript: false,
    css: false,
    html: false,
    yamlGraphql: false,
    markdown: false,
  },
};

const markdownFenceLanguages = new Set(["markdown", "md", "mdx", "remark", "pandoc"]);

function markdownPlugin(formatNestedMarkdown: boolean) {
  if (formatNestedMarkdown) return markdown;

  const originalPrinter = markdown.printers.mdast;
  const originalEmbed = originalPrinter.embed as unknown as
    | ((this: typeof originalPrinter, path: unknown, options: unknown) => unknown)
    | undefined;
  return {
    ...markdown,
    printers: {
      ...markdown.printers,
      mdast: {
        ...originalPrinter,
        embed(path: { node?: { type?: string; isIndented?: boolean; lang?: unknown } }, options: unknown) {
          const node = path?.node;
          if (
            node?.type === "code" &&
            !node.isIndented &&
            typeof node.lang === "string" &&
            markdownFenceLanguages.has(node.lang.toLowerCase())
          ) {
            return undefined;
          }
          return originalEmbed?.call(originalPrinter, path, options);
        },
      },
    },
  };
}

function embeddedPlugins(groups: EmbeddedLanguageGroups) {
  const plugins: any[] = [markdownPlugin(groups.markdown)];
  if (groups.javascript) plugins.push(babel, estree, typescript);
  if (groups.css) plugins.push(postcss);
  if (groups.html) plugins.push(html);
  if (groups.yamlGraphql) plugins.push(yaml, graphql);
  return plugins;
}

export async function formatMarkdown(
  content: string,
  settings: PrettierSettings
): Promise<string> {
  const { embeddedLanguages, ...prettierOptions } = settings;
  const embeddedFormattingEnabled = Object.values(embeddedLanguages).some(Boolean);

  return prettier.format(content, {
    parser: "markdown",
    plugins: embeddedPlugins(embeddedLanguages),
    embeddedLanguageFormatting: embeddedFormattingEnabled ? "auto" : "off",
    ...prettierOptions,
  });
}
