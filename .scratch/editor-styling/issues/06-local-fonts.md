# Issue 02: 本地 TTF 字体打包

## Status: ready-for-agent

## What to build

将 5 种预设字体从 Google Fonts CDN 改为本地 TTF 文件打包，确保离线可用。

## 根因

当前通过 Google Fonts CDN 加载字体，离线环境无法使用。

## Acceptance criteria

- [ ] 5 种预设字体的 TTF 文件下载到 `public/fonts/` 目录
- [ ] 通过 CSS `@font-face` 声明本地字体
- [ ] 移除 `index.html` 中的 Google Fonts CDN `<link>` 标签
- [ ] 更新 CSP 配置移除 Google Fonts 源
- [ ] 字体在离线环境下正常显示

## 字体列表

- JetBrains-Mono.ttf
- Fira-Code.ttf
- Source-Code-Pro.ttf
- Cascadia-Code.ttf
- IBM-Plex-Mono.ttf

## Blocked by

None
