import joplin from "api";
import { SettingItemType } from "api/types";
import {
  DEFAULT_PRETTIER_SETTINGS,
  EndOfLine,
  PrettierSettings,
  ProseWrap,
} from "./prettier";

const SETTINGS_SECTION = "markdown-prettier";
const FORMAT_BEFORE_SYNC_SETTING = "format-before-sync";
const PRINT_WIDTH_SETTING = "printWidth";
const PROSE_WRAP_SETTING = "proseWrap";
const INDENTATION_SETTING = "indentation";
const END_OF_LINE_SETTING = "endOfLine";
const SHOW_DIFF_PREVIEW_SETTING = "showDiffPreview";
const DISPLAY_TOAST_MESSAGES_SETTING = "displayToastMessages";
const FORMAT_EMBEDDED_JAVASCRIPT_SETTING = "formatEmbeddedJavaScript";
const FORMAT_EMBEDDED_CSS_SETTING = "formatEmbeddedCss";
const FORMAT_EMBEDDED_HTML_SETTING = "formatEmbeddedHtml";
const FORMAT_EMBEDDED_YAML_GRAPHQL_SETTING = "formatEmbeddedYamlGraphql";
const FORMAT_EMBEDDED_MARKDOWN_SETTING = "formatEmbeddedMarkdown";
const FORMAT_EMBEDDED_SHELL_SETTING = "formatEmbeddedShell";
const FORMAT_EMBEDDED_XML_SETTING = "formatEmbeddedXml";
const FORMAT_EMBEDDED_SQL_SETTING = "formatEmbeddedSql";
const FORMAT_EMBEDDED_TOML_SETTING = "formatEmbeddedToml";

function isProseWrap(value: unknown): value is ProseWrap {
  return value === "preserve" || value === "always" || value === "never";
}

function isEndOfLine(value: unknown): value is EndOfLine {
  return value === "lf" || value === "crlf" || value === "cr" || value === "auto";
}

type Indentation = "spaces2" | "spaces4";

function isIndentation(value: unknown): value is Indentation {
  return value === "spaces2" || value === "spaces4";
}

function numberSetting(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) && value > 0
    ? value
    : fallback;
}

export async function registerSettings() {
  await joplin.settings.registerSection(SETTINGS_SECTION, {
    label: "Markdown Prettier",
    description: "Settings for Markdown Prettier",
    iconName: "fas fa-code",
  });

  await joplin.settings.registerSettings({
    // Number settings
    [PRINT_WIDTH_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Int,
      value: DEFAULT_PRETTIER_SETTINGS.printWidth,
      public: true,
      label: "Print width",
      description: "Maximum line width used when wrapping Markdown",
    },

    // Dropdown settings
    [PROSE_WRAP_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.String,
      value: DEFAULT_PRETTIER_SETTINGS.proseWrap,
      isEnum: true,
      options: {
        preserve: "Preserve",
        always: "Always",
        never: "Never",
      },
      public: true,
      label: "Prose wrap",
      description: "How Prettier wraps prose paragraphs",
    },
    [INDENTATION_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.String,
      value: "spaces2",
      isEnum: true,
      options: {
        spaces2: "2 spaces",
        spaces4: "4 spaces",
      },
      public: true,
      label: "Indentation",
      description: "Indentation style for nested Markdown content",
    },
    [END_OF_LINE_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.String,
      value: DEFAULT_PRETTIER_SETTINGS.endOfLine,
      isEnum: true,
      options: {
        lf: "LF (macOS, Linux)",
        crlf: "CRLF (Windows)",
        cr: "CR (classic Mac OS)",
        auto: "Auto (detect from note)",
      },
      public: true,
      label: "End of line",
      description: "Line ending style used in formatted notes",
    },

    // Toggle settings
    [FORMAT_BEFORE_SYNC_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: false,
      public: true,
      label: "Format current note before sync",
      description: "Automatically format the current note when synchronization starts",
    },
    // Advanced language groups, ordered by group name
    [FORMAT_EMBEDDED_CSS_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: false,
      public: true,
      advanced: true,
      label: "Format CSS, SCSS, and Less code blocks",
      description: "Format matching fenced code blocks with Prettier",
    },
    [FORMAT_EMBEDDED_HTML_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: false,
      public: true,
      advanced: true,
      label: "Format HTML and Vue code blocks",
      description: "Format matching fenced code blocks with Prettier",
    },
    [FORMAT_EMBEDDED_JAVASCRIPT_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: false,
      public: true,
      advanced: true,
      label: "Format JavaScript, TypeScript, JSX, and JSON code blocks",
      description: "Format matching fenced code blocks with Prettier",
    },
    [FORMAT_EMBEDDED_MARKDOWN_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: false,
      public: true,
      advanced: true,
      label: "Format Markdown code blocks",
      description: "Format nested fenced Markdown code blocks with Prettier",
    },
    [FORMAT_EMBEDDED_SHELL_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: false,
      public: true,
      advanced: true,
      label: "Format Shell code blocks",
      description: "Format matching fenced code blocks with Prettier",
    },
    [FORMAT_EMBEDDED_SQL_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: false,
      public: true,
      advanced: true,
      label: "Format SQL code blocks",
      description: "Format matching fenced code blocks with Prettier",
    },
    [FORMAT_EMBEDDED_TOML_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: false,
      public: true,
      advanced: true,
      label: "Format TOML code blocks",
      description: "Format matching fenced code blocks with Prettier",
    },
    [FORMAT_EMBEDDED_XML_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: false,
      public: true,
      advanced: true,
      label: "Format XML and SVG code blocks",
      description: "Format matching fenced code blocks with Prettier",
    },
    [FORMAT_EMBEDDED_YAML_GRAPHQL_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: false,
      public: true,
      advanced: true,
      label: "Format YAML and GraphQL code blocks",
      description: "Format matching fenced code blocks with Prettier",
    },
    [SHOW_DIFF_PREVIEW_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: false,
      public: true,
      label: "Preview changes before applying",
      description: "Show a diff with Apply and Cancel when manual or sync formatting changes the note",
    },
    [DISPLAY_TOAST_MESSAGES_SETTING]: {
      section: SETTINGS_SECTION,
      type: SettingItemType.Bool,
      value: true,
      public: true,
      label: "Display toast messages",
      description: "Show a toast after manual formatting",
    },
  });
}

export async function isFormatBeforeSyncEnabled(): Promise<boolean> {
  return (await joplin.settings.value(FORMAT_BEFORE_SYNC_SETTING)) === true;
}

export async function loadPrettierSettings(): Promise<PrettierSettings> {
  const values = await joplin.settings.values([
    PRINT_WIDTH_SETTING,
    PROSE_WRAP_SETTING,
    INDENTATION_SETTING,
    END_OF_LINE_SETTING,
    FORMAT_EMBEDDED_JAVASCRIPT_SETTING,
    FORMAT_EMBEDDED_CSS_SETTING,
    FORMAT_EMBEDDED_HTML_SETTING,
    FORMAT_EMBEDDED_YAML_GRAPHQL_SETTING,
    FORMAT_EMBEDDED_MARKDOWN_SETTING,
    FORMAT_EMBEDDED_SHELL_SETTING,
    FORMAT_EMBEDDED_XML_SETTING,
    FORMAT_EMBEDDED_SQL_SETTING,
    FORMAT_EMBEDDED_TOML_SETTING,
  ]);
  const indentation: Indentation = isIndentation(values[INDENTATION_SETTING])
    ? values[INDENTATION_SETTING]
    : "spaces2";
  return {
    printWidth: numberSetting(values[PRINT_WIDTH_SETTING], DEFAULT_PRETTIER_SETTINGS.printWidth),
    proseWrap: isProseWrap(values[PROSE_WRAP_SETTING])
      ? values[PROSE_WRAP_SETTING]
      : DEFAULT_PRETTIER_SETTINGS.proseWrap,
    tabWidth: indentation === "spaces4" ? 4 : DEFAULT_PRETTIER_SETTINGS.tabWidth,
    useTabs: DEFAULT_PRETTIER_SETTINGS.useTabs,
    endOfLine: isEndOfLine(values[END_OF_LINE_SETTING])
      ? values[END_OF_LINE_SETTING]
      : DEFAULT_PRETTIER_SETTINGS.endOfLine,
    embeddedLanguages: {
      javascript: values[FORMAT_EMBEDDED_JAVASCRIPT_SETTING] === true,
      css: values[FORMAT_EMBEDDED_CSS_SETTING] === true,
      html: values[FORMAT_EMBEDDED_HTML_SETTING] === true,
      yamlGraphql: values[FORMAT_EMBEDDED_YAML_GRAPHQL_SETTING] === true,
      markdown: values[FORMAT_EMBEDDED_MARKDOWN_SETTING] === true,
      shell: values[FORMAT_EMBEDDED_SHELL_SETTING] === true,
      xml: values[FORMAT_EMBEDDED_XML_SETTING] === true,
      sql: values[FORMAT_EMBEDDED_SQL_SETTING] === true,
      toml: values[FORMAT_EMBEDDED_TOML_SETTING] === true,
    },
  };
}

export async function loadShowDiffPreview(): Promise<boolean> {
  return (await joplin.settings.value(SHOW_DIFF_PREVIEW_SETTING)) === true;
}

export async function loadDisplayToastMessages(): Promise<boolean> {
  return (await joplin.settings.value(DISPLAY_TOAST_MESSAGES_SETTING)) !== false;
}
