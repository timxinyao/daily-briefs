# 每日资讯站（Daily News）

[English](README.md) | [中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

每日资讯站是一个面向手机阅读的公开站点，发布每日 AI 早报、深读和 Grok Bot 动态。每一期对应上海时区前一个自然日（覆盖日），页面上的正文是当日交付的原文，不会为上网而改写。

**在线地址：** [https://timxinyao.github.io/daily-briefs/](https://timxinyao.github.io/daily-briefs/)

## 功能

- 首页按覆盖日排列目录
- 打开站点时会进入上海时区当天的日页；如果当天尚未发布，则进入最近已发布的一天
- 每天一页，包含三个栏目：早报、深读、Grok Bot 动态
- 条目默认收起，先看标题和一行提要，再按需展开
- 早报的采集说明仍保留在日页中，默认收起，点击后才显示
- 日页底部有固定栏目，可在同一页里跳到对应板块
- 点左上角的「目录」打开日期抽屉，不用跳到单独的目录页
- 可在 iPhone 上添加到主屏幕，当作独立网页应用使用
- 纯静态 HTML、CSS 和少量 JavaScript：不用构建、不用打包，也不引入外部字体、脚本或统计代码

## 使用方法

用浏览器打开[在线地址](https://timxinyao.github.io/daily-briefs/)即可。

在 iPhone 上，请用 Safari 打开站点，点「分享」，再选「添加到主屏幕」。主屏幕上的名称是「每日资讯站」。

打开站点会进入当天的日页；如果当天尚未发布，则进入最近已发布的一天。点左上角的「目录」可以打开日期目录。在日页底部，用「早报」「深读」「Grok Bot」滚到对应栏目。顶栏的「全部展开 / 全部收起」可以一次打开或收起全部条目。

## 本地预览

```bash
git clone https://github.com/timxinyao/daily-briefs.git
cd daily-briefs
```

可以直接用浏览器打开 `index.html` 查看目录（以 `file:` 打开时不会自动跳转），也可以在目录里启动一个本地服务：

```bash
python3 -m http.server 8080
```

然后访问 [http://127.0.0.1:8080/](http://127.0.0.1:8080/)。本地服务与线上站点相同：根地址会进入当天的日页，若当天尚未发布则进入最近已发布的一天。

## 新增一天

1. 复制 `days/` 里已有的日页，另存为 `days/YYYY-MM-DD.html`。文件名用上海时区的覆盖日，不要用发布当天的日期。
2. 保留原文，条目默认全部收起，并保持样式表、manifest、图标和首页的相对路径。早报的采集说明放在默认关闭的 `details.coverage-note` 里，不要直接作为可见导语展示。
3. 早报放在 `#morning`，深读放在 `#depth`，Grok Bot 动态放在 `#grokbot`。
4. 在 `index.html` 的日期列表顶部增加新的一行，并写上实际条数。抽屉目录以首页列表为准，所以首页是唯一数据来源。

## 目录结构

```
index.html              首页目录
days/                   按覆盖日存放的日页
assets/                 共用的样式、图标和少量脚本
manifest.webmanifest    网页应用清单
LICENSE                 MIT 许可证
README.md               英文说明
README.zh-CN.md         中文说明
.nojekyll               让 GitHub Pages 按原样发布文件
```

## 参与贡献

欢迎提交 issue 和 pull request。除非有明确必要，请不要加入统计追踪、外部字体或构建步骤。对外署名一律使用 `timxinyao`。

## 许可证

本项目使用 [MIT 许可证](LICENSE)。Copyright (c) 2026 [timxinyao](https://github.com/timxinyao)。
