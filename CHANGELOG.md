# 更新日志

[前往下载](https://github.com/SidneyArt/GameSparker-Releases/releases/latest) · [返回使用说明](./README.md)

## [v0.1.177](https://github.com/SidneyArt/GameSparker-Releases/releases/tag/v0.1.177)

### Codex 更新后可以直接重新连接

- 修复 Windows 更新 Codex 后，Game Sparker 仍然尝试启动旧版程序，导致账号和模型列表都无法读取的问题。新建会话、扫描智能体和使用 Codex Image 时也会查找当前安装的版本。
- 如果更新时连接中断，请等 Codex 更新完成，在“设置 → 智能体供应商 → Codex”中点击“重新检测”。已有登录仍然有效时，无需重新绑定。
- 连接失败时，设置页会区分找不到程序、执行权限不足、启动超时和无法读取登录状态，避免将连接异常显示成“尚未绑定 Codex”。
- 修复 Windows 上 Codex Image 已经返回图片，却因为临时目录仍被占用而提示生成失败的问题。

## [v0.1.176](https://github.com/SidneyArt/GameSparker-Releases/releases/tag/v0.1.176)

### 修复 Windows 更新后仍是旧版的问题

- 修复部分 Windows 环境中下载和验证已经完成，应用退出后安装程序却没有启动的问题。
- 如果重启后打开的仍是旧版，更新窗口会说明上次安装未完成，可以直接重试，或从发布页下载安装包。
- 后台下载期间可以继续工作，取消后可以重新下载。选择稍后更新会保留已验证的文件，重启前会提醒你处理未保存的工作。

### 升级方法

- 可以在窗口左下角点击版本号，或从头像菜单打开“软件更新”。更新无需登录 GitHub 或 Game Sparker，也无需安装 GitHub CLI。
- 如果 v0.1.175 点击更新后没有重新启动，或更早的版本找不到更新，请保存工作、退出应用，运行下方的 GameSparker-Setup-0.1.176.exe，无需先卸载。

## [v0.1.175](https://github.com/SidneyArt/GameSparker-Releases/releases/tag/v0.1.175)

### Windows 更新

- 点击窗口左下角的版本号，或打开头像菜单里的“软件更新”，就能检查更新。新版会在启动时和每两小时静默检查一次。
- 下载前可以看到版本号、安装包大小和更新说明。下载时可以继续工作、取消或重试，完成验证后再选择立即重启或稍后更新。
- 选择稍后更新会保留已验证的安装包。重启前会再次检查安装包，并提醒你处理未保存的工作。

### 从旧版升级

- v0.1.174 及更早版本如果能在应用内找到本次更新，可以直接升级。
- 如果旧版提示无权限或找不到更新，请保存工作、退出应用，下载并运行下方的 GameSparker-Setup-0.1.175.exe，无需先卸载。
- 从本版开始，下载及更新无需登录 GitHub 或 Game Sparker，也无需安装 GitHub CLI。
