---
title: "Little Whale Player 3.0 发布了"
description: "新增 B 站直连与多平台歌单管理，在同一套界面里播放本地、网易云、QQ 音乐和 B 站。"
slug: "little-whale-player-3"
date: 2026-12-19T02:00:00+08:00
categories:
    - 项目
tags:
    - 开源
    - 音乐播放器
    - Go
---

**[直接下载 Windows x64 安装包（.exe）](https://github.com/zhongqing0322/little-whale-player/releases/download/v3.0.0/Little-Whale-Player-3.0.0-Setup.exe)**

也可以下载包含安装程序和许可证的 [ZIP 压缩包](https://github.com/zhongqing0322/little-whale-player/releases/download/v3.0.0/Little-Whale-Player-3.0.0-Windows-x64.zip)。安装程序目前未做 Windows 数字签名。 [查看 v3.0.0 发布说明](https://github.com/zhongqing0322/little-whale-player/releases/tag/v3.0.0)

[前往 Little Whale Player 产品页，查看播放器预览](/projects/little-whale-player/)

这是小鲸鱼播放器的 3.0 更新。最初的 [2.0.15 发布文章](/p/little-whale-player/) 保留了当时的功能介绍和下载。

## 为什么做这个播放器

我想把本地收藏、网易云音乐、QQ 音乐和 B 站音频放到一个播放队列里，找歌、切歌和查看歌词时都用同一套操作。小鲸鱼播放器的 2.0 版从 Cloudy 的源码出发，沿用它的 Go 和 MyGo 自绘界面；3.0 继续在这个基础上加入 B 站直连，让多个平台的歌单管理更一致。

## 这个版本能做什么

- **本地音乐**可以添加整个文件夹并扫描子目录，也可以把选中的歌曲批量导入曲库。播放器会逐首匹配同目录下的同名 LRC，歌曲右键菜单也能手动指定歌词文件。
- **网易云音乐和 QQ 音乐**支持登录、搜索、浏览歌单和播放。曲目能否播放取决于平台提供的音源和账号权限。
- **B 站**支持独立扫码登录、视频搜索、BV 号查找、收藏夹读取和音频播放。左侧收藏夹采用与网易云、QQ 音乐一致的可折叠分组，无需安装或运行拟声。
- **歌单与收藏夹管理**放在「设置 → 侧栏」，可以按本地、网易云、QQ 和 B 站筛选，搜索并隐藏或恢复左侧项目。隐藏只影响客户端侧栏，不删除平台上的歌单和收藏内容，原有新建和添加功能继续保留。
- **固定工具栏与本地移除**让搜索栏和窗口按钮始终固定，歌曲列表独立滚动，顶部柔和过渡。本地曲库支持移除歌曲并保留磁盘原文件，自建歌单中仅移出当前歌单。
- **听歌统计与资料管理**可以按本地、网易云音乐、QQ 音乐和 B 站查看收听记录，也能备份、恢复和迁移播放器资料。升级继续使用原有资料目录。

从 2.0.15 升级前，建议先在设置中备份资料。3.0 沿用原有曲库、歌单、账号和统计；曲目可用性及播放权限仍以各平台和账号为准。

## 源码与致谢

Little Whale Player 按 AGPL-3.0 开源。感谢 Cloudy、它的上游项目 mygo-cloudmusic，以及 MyGo 的维护者和贡献者。 [小鲸鱼播放器源码](https://github.com/zhongqing0322/little-whale-player/tree/v3.0.0) · [Cloudy](https://github.com/nya-owo/cloudy)
