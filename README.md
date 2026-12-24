# 已安装插件中文化 / Chinese labels for installed plugins

A DeepSeek Harness plugin that shows Chinese labels for installed plugins in the Plugins sidebar.

一个 DeepSeek Harness 插件，在「插件 → 已安装」侧栏为已安装插件显示中文名称。

## What it does / 功能

- Reads the installed bundle list through DSH's Client Remote service and checks each plugin's localized title.
- Keeps existing Chinese titles as they are; for English-only titles it shows a built-in Chinese name, plus a Chinese-name badge on the detail page.
- Uses the official `ctx.pluginSections` and `plugins.detail.badge` extension points; only display names change.
- Refreshes on `plugin-manager/changed` and connection reset; releasing the plugin restores the original Installed group.

- 通过 DSH Client Remote 读取已安装 bundle 列表，检查每个插件的本地化标题。
- 有中文的标题原样沿用；无中文的显示内置中文译名，并在详情页补「中文名」标签。
- 与 `dsh-plugin-autoupdater` 联动：其「更新」检查后未安装时，在中文分组和详情页标签追加 🔵（可更新）/ 🔴（不适配）；未安装该插件时静默降级。
- 使用官方 `ctx.pluginSections` 与 `plugins.detail.badge` 扩展点，只改显示。
- 监听 `plugin-manager/changed` 与连接恢复自动刷新；停用后原「已安装插件」分组恢复。

## Built-in Chinese names / 内置中文译名

| Package | Chinese name |
| --- | --- |
| `@michengai/dsh-archive-manager` | 会话归档管理器 |
| `@wxg-prc-cpg/browser-skill-dsh-plugin` | 浏览器技能插件 |
| `dsh-builtin-browser` | 内置侧栏浏览器 |
| `superpowers-dsh` | 超级能力开发技能集 |
| `dsh-connect-workbuddy` | WorkBuddy 模型接入 |
| `dsh-univer-office` | Univer 办公协作插件 |

## Install / 安装

From GitHub:

```
dsh plugin add https://github.com/jyz48prsbr-netizen/dsh-installed-zh-labels
```

From npm:

```
dsh plugin add dsh-installed-zh-labels
```

## Notes / 注意

- Display only: it never modifies, disables, or uninstalls other plugins.
- New bundles outside the built-in table get an automatic `<short name> 插件` label until the name table is extended.
- Requires DSH `>=0.4.0-alpha.1 <0.5.0-0` for `pluginSections` and `plugins.detail.badge`.

## License

MIT
