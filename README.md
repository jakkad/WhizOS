# WhizOS

WhizOS is an Obsidian dashboard for writing, organizing, and reviewing your work. The starter vault includes the WhizOS dashboard, the Ergond theme, and the folders, templates, and Bases used by the dashboard.

## Open the starter vault

1. Open the `starter-vault` folder as a vault in Obsidian.
2. In **Settings → Community plugins**, turn on community plugins if prompted and enable **WhizOS**.
3. Click the WhizOS ribbon icon or run **WhizOS: Open dashboard**.
4. Follow [Start Here](starter-vault/0%20System/10%20Manual/Start%20Here.md) inside the vault.

The plugin targets Obsidian 1.8.3 or later. Enable the Bases core plugin on Obsidian 1.9.10 or later to use saved Bases and the Tracker collections. The dashboard uses the open vault’s notes, templates, and Bases. Projects save inside the vault by default.

## Install the dashboard in another vault

Copy `main.js`, `manifest.json`, `styles.css`, and the font license files from `dashboard-plugin/` into `.obsidian/plugins/whizos-dashboard/` in the vault. Reload Obsidian and enable **WhizOS**. Ergond is the default dashboard appearance. To use Ergond for the rest of Obsidian, copy the `starter-vault/.obsidian/themes/Ergond/` folder into the vault's `.obsidian/themes/` folder and select **Ergond** under **Settings → Appearance**.

See the [Vault Guide](starter-vault/0%20System/10%20Manual/Vault%20Guide.md) for the expected folder layout and [Properties](starter-vault/0%20System/10%20Manual/Properties.md) for note fields. In **System → Settings → Folders**, you can point the dashboard to existing Manual, Projects, Assets, Changelog, and Backup Log folders.

## Build

Run `npm run build` and `npm run check` from `dashboard-plugin/` with Node.js 20 or later. The build copies the editable plugin bundle from `src/main.js` to the installable `main.js`. Copy the installable files into `starter-vault/.obsidian/plugins/whizos-dashboard/` to test your changes.

## Make a release candidate

Run the build and check commands, then copy the rebuilt `main.js` into the starter vault's plugin folder. Run `npm run release` from `dashboard-plugin/` (requires `zip`). The script verifies both plugin copies and packages only files listed in `scripts/release-files.json`. Workspace history, saved plugin settings, extra notes, and the unused Primary theme stay out of the ZIP.

Each listed file has a reviewed SHA-256 digest. If a file changes, inspect its diff for personal content before updating its digest. Run `shasum -a 256 "path/to/file"` from the repository root for each intentional change. Keep both plugin copies identical. Run `npm test` in `dashboard-plugin/` to check the release safeguards (requires `zip` and `unzip`).

Use an extracted copy of the resulting ZIP to test installation. In an existing vault, the Folders settings cover Manual, Projects, Assets and maintenance logs; other modules such as Quick Capture still use their documented WhizOS defaults. Test on a copy of an existing vault before enabling the plugin there.

This is a private release candidate. Choose a license for the original WhizOS code and Ergond assets before public redistribution. The bundled third-party fonts retain their own licenses.
