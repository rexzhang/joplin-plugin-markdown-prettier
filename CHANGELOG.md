# Changelog

## Next

- fix(editor): keep cursor position in view after formatting
  - Map the selection across formatting changes and scroll it back into view

## 0.2.0 - 20261215

- fix(plugin): sync the plugin manager version with package.json
  - Derive the packaged manifest version from package.json during the build
- feat(settings): add prettier formatting options
  - Expose printWidth, proseWrap, indentation, and endOfLine
  - Group settings by control type and label line endings with their operating systems
  - Add per-group switches for embedded JavaScript/TypeScript/JSX/JSON, CSS/SCSS/Less, HTML/Vue, YAML/GraphQL, Markdown, Shell, XML/SVG, SQL, and TOML code block formatting
  - Use @dprint/toml through a local Prettier adapter for TOML formatting
  - Group the embedded code block switches under Advanced settings
  - Add optional diff preview before applying changes, including sync formatting
  - Add toast feedback for manual formatting
- feat(settings): add optional format before sync
  - Format the current note when synchronization starts, disabled by default
- fix(editor): support joplin codemirror 6 and 5
  - Sync plugin API declarations with Joplin v3.8.4
  - Handle async formatting without overwriting concurrent edits
- build(deps): upgrade dependencies to latest versions
  - Migrate to Prettier 3, Webpack 5, TypeScript 7, and ESM tooling
  - Replace Yarn with npm and update release workflow to Node 24

## [0.1.3](https://github.com/shufo/joplin-plugin-markdown-prettier/compare/v0.1.2...v0.1.3) (2022-07-22)


### Miscellaneous

* **deps:** bump prettier from 2.6.2 to 2.7.1 ([4f3dab2](https://github.com/shufo/joplin-plugin-markdown-prettier/commit/4f3dab2a0928388c231e457c4b707d3529b3b7e4))
* **deps:** bump terser from 4.8.0 to 4.8.1 ([026b682](https://github.com/shufo/joplin-plugin-markdown-prettier/commit/026b682bd4a5e9a56b8b3bac5509b9db39af4bf4))

## [0.1.2](https://github.com/shufo/joplin-plugin-markdown-prettier/compare/v0.1.1...v0.1.2) (2022-06-16)


### Miscellaneous

* 🤖 unnecessary ci step ([c7a8bc2](https://github.com/shufo/joplin-plugin-markdown-prettier/commit/c7a8bc2ae624238f6ca4f6c626993c072b2d1506))

## [0.1.1](https://github.com/shufo/joplin-plugin-markdown-prettier/compare/v0.1.0...v0.1.1) (2022-06-16)


### Miscellaneous

* 🤖 update manifest.json ([16bd544](https://github.com/shufo/joplin-plugin-markdown-prettier/commit/16bd5449b1e120d93a84a2d05bd9da5f27f61ea1))
* 🤖 use yarn ([2bc48df](https://github.com/shufo/joplin-plugin-markdown-prettier/commit/2bc48df3ff307a6300d521f0b245d5ea14221276))

## 0.1.0 (2022-06-16)


### Miscellaneous

* 🤖 specify initial release as 0.1.0 ([0d5856c](https://github.com/shufo/joplin-plugin-markdown-prettier/commit/0d5856cea70ca68575c50281ef620422216c53a9))
* 🤖 update manifest.json ([5e8e6d0](https://github.com/shufo/joplin-plugin-markdown-prettier/commit/5e8e6d05eae0f59bb0ab56dcc7d3fe117cc59ef0))
* Initialized ([6f8a670](https://github.com/shufo/joplin-plugin-markdown-prettier/commit/6f8a67038d15961ea7a6253fec26c539be6651a1))
