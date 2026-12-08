---
type: guide
---

# Maintenance Guide

## Back up the vault

1. Copy the entire vault, including its hidden `.obsidian` directory, using your preferred backup tool.
2. Open or inspect the copy and verify that notes and attachments are present.
3. In **Maintenance → Backup Log**, record the copy's location and what you verified.

## Update the dashboard

1. Back up the vault.
2. Replace `main.js`, `manifest.json`, and `styles.css` inside `.obsidian/plugins/whizos-dashboard/` with files from the same release.
3. Reload Obsidian, open WhizOS, and check the sections you use. Keep `data.json` if it exists so your module settings carry forward.
4. Record vault structure or workflow changes under **Maintenance → Changelog**.
