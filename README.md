# Joplin Export Import

<a href="https://github.com/sponsors/theluckystrike/sponsorships?tier_id=690565&frequency=one-time&metadata_source=joplin-import"><img alt="Pro is 29 dollars once or 9 dollars a month on GitHub Sponsors" src="https://img.shields.io/badge/Pro-%2429%20once%20or%20%249%2Fmonth-ea4aaa?logo=githubsponsors&logoColor=white"></a>

Import a Joplin JEX archive into your vault as Markdown notes. Notebooks become folders, Joplin links become vault links, and resources become attachments. The report names each Joplin Markdown link `[...](:/<id>)` that stays as source text. Notes keep their source ID, tags and dates in their properties. Check the preview before the import.

The plugin reads the archive on your device and does not change it. The import needs no account and no network. The screenshots show sample notes.

<img src="https://raw.githubusercontent.com/theluckystrike/joplin-import/HEAD/docs/import-flow.gif" alt="Preview a Joplin archive, import it, then read a linked note and a note with an embedded sample image" width="720">

## Features

### Preview the archive before a write

Select a `.jex` file that is in your vault and an output folder. The preview shows the counts of the archive, of new notes and attachments, and of existing paths to skip. It shows the first output paths and lists missing resources, missing note links, unsupported items, changed tag names and notebook problems. Select Copy summary to copy the preview counts and issue lists as Markdown before you import.

The preview converts the notes in memory and writes nothing. Close the window without Import, and no folder or file is created. Import creates new files only: it checks each output path just before the write and skips a path that exists. With "Write a report note" on, the report gives counts, errors, missing resources and unsupported items.

The plugin rejects an archive with an absolute member path, a `..` part, a symbolic or hard link, a device, two members with the same name, or a damaged header. This check runs when the plugin reads the archive, before the first write.

<img src="https://raw.githubusercontent.com/theluckystrike/joplin-import/HEAD/docs/preview.png" alt="The import window with the archive counts, the output paths and the report lists" width="720">

### Notebooks as folders, links as vault links

Each notebook becomes a folder, and a sub-notebook a sub-folder. A note in notebook Work with the title Plan becomes `Work/Plan--<source id>.md`. A long name is cut to 80 characters and 200 UTF-8 bytes, then loses dots and spaces at its end. A reserved Windows name such as CON gets `_` after the reserved part. A notebook below level 64 uses the folder of its level-64 parent, and the report names it. With the same note title and notebook path, a later import finds the same file.

A Joplin note link such as `[Other](:/<note id>)` becomes `[[<output folder>/Work/Other--<note id>|Other]]`, so the label stays. A heading anchor stays as Joplin wrote it, so the link opens the note but can miss the heading. Links inside fenced code blocks stay as they are. A line such as ```` ```js``` ```` does not start a fence.

Each new imported note gets these properties: `title`, `joplin_id`, `created` and `updated` when valid dates are in the archive (source dates, not the import time), `tags`, `joplin_todo` for to-do notes, and `joplin_hash`. When the archive has the user-set dates of the Joplin app, the plugin uses them. The note body stays as it is in Joplin, except for the converted links.

<img src="https://raw.githubusercontent.com/theluckystrike/joplin-import/HEAD/docs/note-links.png" alt="An imported note with vault links to two other notes, the Research tag and the source dates" width="720">

### Local attachments

The import copies each resource that has a file to `<output folder>/_resources/<resource id>`, with an extension when present. A Joplin image embed becomes an Obsidian embed with the alt label preserved. A link to a PDF or another file becomes a plain vault link. An image inside a link, as the web clipper writes it, becomes a Markdown image inside a Markdown link, and a note target becomes the note path. An HTML image tag with a resource ID becomes an embed with its pixel width, if set.

When a resource has no file in the archive, the source link or tag stays and the report names it. The other notes import as usual. When a folder cannot be created, the report names it and the import skips its files.

<img src="https://raw.githubusercontent.com/theluckystrike/joplin-import/HEAD/docs/attachment.png" alt="An imported note with the embedded coast image and the missing tram image" width="720">

### Resync changed notes (Pro)

Put a newer `.jex` file in the vault, select it with the same output folder, select Preview and then "Preview changes". The list shows the imported notes that have a different text in the new archive. A note that you changed in the vault after the import is listed as edited and stays unchanged. Select "Update N notes" to write the changed notes. The plugin uses the `joplin_hash` property to find notes that you edited.

Resync only updates notes at the same output paths. It does not delete or create notes or copy attachments.

<img src="https://raw.githubusercontent.com/theluckystrike/joplin-import/HEAD/docs/resync.png" alt="The Pro resync list of changed notes from a later archive" width="720">

### Audit several archives (Pro)

Select two or more `.jex` files in the import window and select "Write audit". The plugin writes one note into the output folder. It has a table with one row for each archive: notes, HTML notes, note links, resource links, resolved links, links into another selected archive, missing targets and unused resources. Lists below the table name each problem and the notes that are in more than one archive.

<img src="https://raw.githubusercontent.com/theluckystrike/joplin-import/HEAD/docs/audit.png" alt="The Pro audit note with a table for two archives" width="720">

## Install

Open Settings, Community plugins, then Browse. Search for "Joplin Export Import". Select Install, then Enable.

For manual installation, copy `main.js`, `manifest.json` and `styles.css` from the latest release into `<vault>/.obsidian/plugins/joplin-import/`. Reload Community plugins, then enable Joplin Export Import. Obsidian 1.13.4 or later is necessary.

## Usage

1. In Joplin, select File, Export all, JEX.
2. Copy the `.jex` file into your vault.
3. Run the command `Joplin Export Import: Import a Joplin archive`, or right-click the `.jex` file in the file list and select "Import this Joplin archive".
4. Select the archive and type the output folder. The default is `Joplin import`.
5. Select Preview. Read the counts and open the report lists.
6. Select Import. The status line shows the counts of created files, skipped paths and errors, and the report path, if any.

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| Output folder | `Joplin import` | Default vault folder for imported notes and attachments. You can override it in the import window. |
| Write a report note | On | Writes a report note with counts, errors, missing resources and unsupported items into the output folder. |
| Pro | Signed out | GitHub Sponsors sign in, sponsorship status and manual refresh. |

## Pro

Pro adds resync for changed notes after a file-by-file preview and multi-archive link auditing. Select two or more `.jex` files to write one Markdown audit note into your output folder with link, attachment, and duplicate counts.

## FAQ

### Which notes does the plugin import?

Notes with a Markdown body. Joplin can also keep a note as HTML, for example a web clip. This version does not convert HTML notes; the report lists each one. Encrypted items and note history are not imported. The report lists encrypted items and gives the count of revision items.

### What happens to Joplin tags?

Tag names go into the `tags` property. Obsidian tags cannot have spaces, so a space becomes a hyphen and the report names the change. If the converted tag is empty or contains digits only, it is not written and the report names it.

### How large can an archive be?

The limit is 100 MiB for the `.jex` file. The plugin checks the size before it reads the file. For a larger collection, export a few notebooks per file and import each file into the same output folder.

## NoteMods Pro

One sponsorship activates Pro in this plugin and across every NoteMods plugin. After 150 licenses sold, the founding tier is closed. Pick either [$29 lifetime one-time](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690565&frequency=one-time) before the next tier moves to $49 and then $79, or [$9/mo monthly (cancel anytime)](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690564&frequency=recurring) if you prefer a monthly subscription.

| Plan | Price | Included |
| --- | --- | --- |
| Free | $0 | Core features with no account required |
| NoteMods Pro | $29 lifetime one-time (next tier $49, then $79) or $9/mo monthly (cancel anytime) | All Pro features in this plugin and every NoteMods plugin |

Explore the [NoteMods starter vault](https://notemods.com/starter-vault/), browse [NoteMods tools](https://notemods.com/tools/), or use the [quick install guide](https://notemods.com/install-now/) to get set up in minutes.

## Payment, account and network

The core features are free. Pro features need a GitHub Sponsors sponsorship of theluckystrike: $9 a month or more, or $29 once. A total payment of $29 meets the payment requirement for Pro without further payment. Sign-in and the checks below still apply. Your notes stay readable and editable with or without Pro.

[One payment turns on Pro in every NoteMods plugin](https://notemods.com/pro/).

GitHub handles the payment. Sponsor at https://notemods.com/pro/go?p=joplin-import&s=readme. You need no account for the free features. Pro needs the GitHub account that sponsors.

Until you select "Sign in with GitHub" in the settings, Joplin Export Import makes no network requests. Sign in uses the GitHub device flow. Joplin Export Import sends its public client ID and the scope `read:user` to `https://github.com/login/device/code` and shows you a code. While you enter the code at https://github.com/login/device, it asks `https://github.com/login/oauth/access_token` every few seconds to check the sign-in status. The scope permits profile reads only. GitHub needs this access to show the sponsorship tier. It grants no repository scope and no write access.

After sign in, Joplin Export Import sends one query to `https://api.github.com/graphql`. It checks if the signed-in account sponsors theluckystrike. It asks for the tier and the total payment to theluckystrike. The plugin reuses a successful check for 7 days. Failed checks can retry after 6 hours. Select Refresh to request an earlier check. It sends no note content, file names or other vault data, and it has no telemetry.

After a successful check, Pro can work offline for up to 14 days. Sign out or a negative sponsorship answer turns Pro off. The plugin stores the GitHub token through the secret storage API of Obsidian. It does not put the token in its saved settings or its local sponsorship data. The local storage of this device keeps your GitHub login, the tier and the time of the last check. Sign out clears the token. You can also revoke the access in your GitHub settings, under Applications.

## Support

Report a problem in the repository issues with the app version and the error text. Remove private text before you share an archive. License: MIT.

## 30-second workflow quickstart

1. Export a `.jex` archive from Joplin and place that file inside your Obsidian vault.
2. Right-click the `.jex` file and select "Import this Joplin archive", or run `Joplin Export Import: Import a Joplin archive` from the command palette.
3. Pick an output folder, select Preview to inspect note counts and missing links, then select Import to create your Markdown notes and attachments.

## Free and Pro comparison

| Feature | Free | NoteMods Pro ($29 lifetime one-time or $9/mo monthly) |
| --- | --- | --- |
| Core plugin workflow | Included | Included |
| Saved presets and Pro options | Limited | Included across all 278+ NoteMods plugins |
| Activation method | None needed | Instant GitHub sign-in with no license keys |
| Obsidian Starter Vaults | [35 free Starter Vaults](https://notemods.com/starter-vault/) | [35 free Starter Vaults](https://notemods.com/starter-vault/) |

- [Get lifetime Pro ($29 one-time)](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690565&frequency=one-time)
- [Start monthly Pro ($9/mo, cancel anytime)](https://github.com/sponsors/theluckystrike/sponsorships?sponsor=theluckystrike&tier_id=690564&frequency=recurring)
- [Try 60 free Obsidian browser tools](https://notemods.com/tools/)
- [Download 35 Obsidian Starter Vaults](https://notemods.com/starter-vault/)

## Need a custom Obsidian plugin for work

If your team needs a private plugin or a tailored workflow, [NoteMods Custom](https://notemods.com/custom/) offers a $199 tweak, a $999 sprint, or a $9,999 same-day dedicated build. For existing plugins, [NoteMods Pro](https://notemods.com/pro/) unlocks every Pro feature at $9/mo monthly or $29 lifetime.
