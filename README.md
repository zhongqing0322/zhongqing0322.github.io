# zhongqing0322 的博客

使用 [Hugo](https://gohugo.io/) 与 [Stack](https://github.com/CaiJimmy/hugo-theme-stack) 构建，发布到 GitHub Pages。

## 本地预览

安装 Hugo Extended 和 Go，然后在仓库根目录运行：

```sh
hugo server -D
```

打开 `http://localhost:1313/`。正式构建运行 `hugo --gc --minify`，输出在 `public/`，不需要提交该目录。

## 写文章

新建 `content/post/<slug>/index.md`。例如：

```yaml
---
title: "文章标题"
date: 2026-12-08
description: "一句简介"
categories: ["随笔"]
tags: ["记录"]
draft: false
---
```

正文写在 front matter 下方，图片可放在文章目录中并用相对路径引用。站名、简介和侧栏配置在 `config/_default/`，颜色与细节在 `assets/scss/custom.scss`。

## 发布

将仓库推送到 GitHub，进入 **Settings → Pages**，将 **Build and deployment → Source** 设为 **GitHub Actions**。每次推送到 `main`，`.github/workflows/deploy.yml` 会自动构建和发布。默认网址为 <https://zhongqing0322.github.io/>。

Stack 主题遵循 GPL-3.0-only 许可；本仓库保留其主题署名，详见主题仓库。
