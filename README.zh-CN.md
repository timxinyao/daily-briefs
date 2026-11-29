# 每日资讯站（Daily News）

[English](README.md) | [中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

每日资讯站是一个面向手机阅读的公开站点，发布每日 AI 早报、深读和 Grok Bot 动态。每一期以亚洲／上海时区（`Asia/Shanghai`）的发布日期标识，采集范围仍是该时区前一个完整的自然日；页面上的正文是当日交付的原文，不会为上网而改写。

**在线地址：** [https://timxinyao.github.io/daily-briefs/](https://timxinyao.github.io/daily-briefs/)

## 功能

- 首页按发布日期排列目录
- 打开站点时会进入发布日期为上海时区今天的日页；如果今天尚未发布，则进入最近已发布的一期
- 每天一页，包含三个栏目：早报、深读、Grok Bot 动态
- 条目默认收起，先看标题和一行提要，再按需展开
- 早报的采集说明仍保留在日页中，放在「采集说明」下，默认收起，点击后才显示
- 点左上角的目录图标打开日期抽屉，不用跳到单独的目录页
- 顶栏为图标按钮：目录、日页上的展开／收起切换，以及刷新
- 日页底部有固定栏目，可在同一页里跳到对应板块
- 可在 iPhone 上添加到主屏幕，当作独立网页应用使用
- 日页由同一套模板和一份 JSON 数据生成。GitHub Pages 仍直接发布静态 HTML，不用打包，也不引入外部字体、脚本或统计代码

## 使用方法

用浏览器打开[在线地址](https://timxinyao.github.io/daily-briefs/)即可。

在 iPhone 上，请用 Safari 打开站点，点「分享」，再选「添加到主屏幕」。主屏幕上的名称是「每日资讯站」。

打开站点会进入当天的日页；如果当天尚未发布，则进入最近已发布的一天。点左上角的目录图标可以打开日期目录。在日页底部，用「早报」「深读」「Grok Bot」滚到对应栏目。顶栏的展开／收起按钮可以一次打开或收起全部条目，刷新按钮会重新载入页面。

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

## 每日发布

日常发布的采集范围仍是上海时区的前一个完整自然日，不必手改模板、样式或日页框架。

1. 撰写 `data/YYYY-MM-DD.json` 时，文件名和 `date` 字段均使用发布日期（上海时区的今天）。字段以 `data/day.schema.json` 为准，完整示例见 `data/day.example.json`。把早报采集说明写在 `morning.coverage_note` 里（HTML），它会出现在默认关闭的「采集说明」中。`grokbot.lede` 也描述覆盖时段，而不是发布日期。条目标题和提要用纯文本，正文用 HTML，以便一次性放入终稿和链接，不必再改写一遍。
2. 在仓库根目录运行：

```bash
python3 scripts/publish-day.py data/YYYY-MM-DD.json
```

命令会校验数据、用 `templates/day.html` 生成 `days/YYYY-MM-DD.html`，并在 `index.html` 中插入或更新对应的目录行（日期和实际条数由数据计算，目录仍按日期从新到旧排列）。脚本不会执行 commit 或 push。
3. 提交 `data/YYYY-MM-DD.json`、`days/YYYY-MM-DD.html` 和 `index.html`，再推送到 `main`。

如果改了共用模板或样式，请重新生成全部日页并提交结果：

```bash
python3 scripts/build-days.py
```

### 数据字段

| 字段 | 作用 |
| --- | --- |
| `date` | 上海时区的发布日期，`YYYY-MM-DD`，须与文件名一致。 |
| `morning.coverage_note` | 采集说明，HTML，默认收在「采集说明」里。 |
| `morning.items` | 早报条目。 |
| `depth.lede` | 深读栏目下的短导语，HTML。 |
| `depth.items` | 深读条目。 |
| `grokbot.lede` | 覆盖时间导语，HTML。 |
| `grokbot.groups` | 分组，每组有 `title` 和 `items`。 |

每条有 `title`、可选的 `blurb`，以及 `body`（HTML）。来源说明或统计行请设置 `"numbered": false`，这样不会编号，也不计入目录条数。栏目标题可省略，缺省时按日期生成（`AI 早报｜Y 年 M 月 D 日`、`深读`、`每日 Grok Bot 动态｜YYYY-MM-DD`）。

## 目录结构

```
index.html              首页目录，按发布日期排列
days/                   按发布日期生成的日页
data/                   日页内容（文件名 YYYY-MM-DD.json 使用发布日期）和 JSON 模式
templates/day.html      共用的日页模板
scripts/publish-day.py  每日发布：校验、生成一页、更新目录
scripts/build-days.py   模板变更后重新生成全部日页
assets/                 共用的样式、图标和脚本
manifest.webmanifest    网页应用清单
LICENSE                 MIT 许可证
README.md               英文说明
README.zh-CN.md         中文说明
.nojekyll               让 GitHub Pages 按原样发布文件
```

## 参与贡献

欢迎提交 issue 和 pull request。除非有明确必要，请不要加入统计追踪、外部字体或打包步骤。对外署名一律使用 `timxinyao`。

## 许可证

本项目使用 [MIT 许可证](LICENSE)。Copyright (c) 2026 [timxinyao](https://github.com/timxinyao)。
