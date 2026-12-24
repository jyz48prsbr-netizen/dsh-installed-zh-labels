# Chinese labels for installed plugins

Adds an **Installed plugins (Chinese labels)** section to the **Plugins → Installed** sidebar and takes over the display names of installed bundles.

## Usage

- Bundles that already have a Chinese title keep their own title unchanged.
- Bundles with no Chinese in their title show a built-in Chinese name; the detail page also shows a Chinese-name badge beside the original title.
- Newly installed bundles not yet in the name table show `<short name> 插件`, marked as an automatic Chinese label on the detail page.
- The section refreshes automatically after install, removal, or enablement changes.

## Notes

- Display only: this plugin never edits other plugins' files or configuration and never uninstalls or disables anything.
- Selecting an entry opens the native bundle detail page; switches, uninstall, and updates remain host-owned.
- Turning off or removing this plugin restores DSH's original Installed group.
