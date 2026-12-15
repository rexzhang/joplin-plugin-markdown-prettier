# Joplin Plugin Markdown Prettier

Format your joplin markdown note by prettier.

## Installation

Search and install plugin `Markdown Prettier` from joplin plugin list.

<img src="https://user-images.githubusercontent.com/1641039/173973648-aef0ba9f-1bbf-4308-ada9-fd9d6cae7fb7.png" width="500">


## Usage

You can format notes from Toolbar and Context Menu.

<img src="https://user-images.githubusercontent.com/1641039/173964690-da645016-d413-461a-b1fb-6dd132855550.gif" width="650">

### Format before sync

Enable `Format current note before sync` in the plugin settings to automatically format the current note when synchronization starts. If preview is enabled, changes found during sync formatting are shown in the diff dialog before applying. Sync formatting does not show toast messages. This option is disabled by default and applies when the note is open in the Markdown editor.

### Settings

Formatting is powered only by Prettier. The following settings are available under `Markdown Prettier`:

- Print width: integer, default `80`
- Prose wrap: `preserve` (default), `always`, `never`
- Indentation: `2 spaces` (default), `4 spaces`
- End of line: `LF (macOS, Linux)` (default), `CRLF (Windows)`, `CR (classic Mac OS)`, `Auto (detect from note)`
- Format current note before sync: on/off, default off
- Format JavaScript, TypeScript, JSX, and JSON code blocks: on/off, default off
- Format CSS, SCSS, and Less code blocks: on/off, default off
- Format HTML and Vue code blocks: on/off, default off
- Format YAML and GraphQL code blocks: on/off, default off
- Format Markdown code blocks: on/off, default off
- Preview changes before applying: on/off, default off; shows a diff with Apply/Cancel for manual formatting and for changes found before sync
- Display toast messages: on/off, default on; reports manual formatting results and errors

The five embedded code block switches are grouped under the Advanced settings section.

Options from custom Markdown formatters that Prettier does not support, such as heading, list, quote, or table normalization, are not included.

### Shortcut

Windows: `Alt + Shift + F`

You can also configure Shortcut from `Tools > Options > Keyboard Shortcuts > Format Note`.

![2022-06-16_09-25](https://user-images.githubusercontent.com/1641039/173964894-6c1e2f87-3878-4d68-b8db-e5a6b76081e8.png)

## Contributing

1.  Fork it
2.  Create your feature branch (`git checkout -b my-new-feature`)
3.  Commit your changes (`git commit -am 'Add some feature'`)
4.  Push to the branch (`git push origin my-new-feature`)
5.  Create new Pull Request

## Contributors

<!-- readme: collaborators,contributors -start -->
<table>
<tr>
    <td align="center">
        <a href="https://github.com/shufo">
            <img src="https://avatars.githubusercontent.com/u/1641039?v=4" width="100;" alt="shufo"/>
            <br />
            <sub><b>Shuhei Hayashibara</b></sub>
        </a>
    </td></tr>
</table>
<!-- readme: collaborators,contributors -end -->

## LICENSE

MIT
