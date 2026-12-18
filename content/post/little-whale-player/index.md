---
title: "Little Whale Player 2.0.15 发布了"
description: "一款用 Go 和 MyGo 构建的桌面音乐播放器，把本地曲库、网易云音乐和 QQ 音乐放进同一个客户端。"
slug: "little-whale-player"
date: 2026-12-14T00:00:00+08:00
categories:
    - 项目
tags:
    - 开源
    - 音乐播放器
    - Go
---

**[直接下载 Windows x64 安装包（.exe）](https://github.com/zhongqing0322/little-whale-player/releases/download/v2.0.15/Little-Whale-Player-2.0.15-Setup.exe)**

也可以下载包含安装程序和许可证的 [ZIP 压缩包](https://github.com/zhongqing0322/little-whale-player/releases/download/v2.0.15/Little-Whale-Player-2.0.15-Windows-x64.zip)。安装程序目前未做 Windows 数字签名。 [查看 v2.0.15 发布说明](https://github.com/zhongqing0322/little-whale-player/releases/tag/v2.0.15)

[前往 Little Whale Player 产品页，查看播放器预览](/projects/little-whale-player/)

## 为什么做这个播放器

我想把本地收藏、网易云音乐和 QQ 音乐放到一个播放队列里，找歌、切歌和查看歌词时都用同一套操作。小鲸鱼播放器的 2.0 版从 Cloudy 的源码出发，沿用它的 Go 和 MyGo 自绘界面，再逐步加入 QQ 音乐接入、本地曲库管理和按来源查看的听歌统计。

## 这个版本能做什么

- **本地音乐**可以添加整个文件夹并扫描子目录，也可以把选中的歌曲批量导入曲库。播放器会逐首匹配同目录下的同名 LRC，歌曲右键菜单也能手动指定歌词文件。
- **网易云音乐和 QQ 音乐**支持登录、搜索、浏览歌单和播放。曲目能否播放取决于平台提供的音源和账号权限。
- **听歌统计与资料管理**可以按本地、网易云音乐和 QQ 音乐查看收听记录，也能备份、恢复和迁移播放器资料。

接下来我会继续打磨 QQ 音乐的推荐、搜索和歌单体验，让常用操作在两个平台之间更一致。

## 源码与致谢

Little Whale Player 按 AGPL-3.0 开源。感谢 Cloudy、它的上游项目 mygo-cloudmusic，以及 MyGo 的维护者和贡献者。 [小鲸鱼播放器源码](https://github.com/zhongqing0322/little-whale-player/tree/v2.0.15) · [Cloudy](https://github.com/nya-owo/cloudy)
