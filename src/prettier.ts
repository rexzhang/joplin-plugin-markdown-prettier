import xml from "@prettier/plugin-xml";
import * as prettier from "prettier/standalone";
import * as babel from "prettier/plugins/babel";
import * as estree from "prettier/plugins/estree";
import * as graphql from "prettier/plugins/graphql";
import * as html from "prettier/plugins/html";
import * as markdown from "prettier/plugins/markdown";
import * as postcss from "prettier/plugins/postcss";
import * as typescript from "prettier/plugins/typescript";
import * as yaml from "prettier/plugins/yaml";
import * as sh from "prettier-plugin-sh";
import sql from "prettier-plugin-sql";
import tomlPlugin from "./dprintToml";

export type ProseWrap = "preserve" | "always" | "never";
export type EndOfLine = "lf" | "crlf" | "cr" | "auto";

export interface EmbeddedLanguageGroups {
  javascript: boolean;
  css: boolean;
  html: boolean;
  yamlGraphql: boolean;
  markdown: boolean;
  shell: boolean;
  xml: boolean;
  sql: boolean;
  toml: boolean;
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
    shell: false,
    xml: false,
    sql: false,
    toml: false,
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

const shellPlugin = {
  languages: sh.languages.filter((language) => language.name === "Shell"),
  parsers: { sh: sh.parsers.sh },
  printers: { sh: sh.printers.sh },
  options: sh.options,
};

const xmlPlugin = {
  ...xml,
  // Match XML/SVG fence labels and aliases only, not unrelated file extensions.
  languages:
    xml.languages
      ?.filter((language) => language.name === "XML" || language.name === "SVG")
      .map((language) => ({ ...language, extensions: undefined, filenames: undefined })) ?? [],
};

function embeddedPlugins(groups: EmbeddedLanguageGroups) {
  const plugins: any[] = [markdownPlugin(groups.markdown)];
  if (groups.javascript) plugins.push(babel, estree, typescript);
  if (groups.css) plugins.push(postcss);
  if (groups.html) plugins.push(html);
  if (groups.yamlGraphql) plugins.push(yaml, graphql);
  if (groups.shell) plugins.push(shellPlugin);
  if (groups.xml) plugins.push(xmlPlugin);
  if (groups.sql) plugins.push(sql);
  if (groups.toml) plugins.push(tomlPlugin);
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
