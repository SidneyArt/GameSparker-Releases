# Game Sparker

**[下载 Windows x64 版](https://github.com/SidneyArt/GameSparker-Releases/releases/latest)** · [中文图文手册](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/README.md) · [English guide](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/English.md) · [更新日志](./CHANGELOG.md) · [历史版本](https://github.com/SidneyArt/GameSparker-Releases/releases)

Game Sparker 是面向游戏开发者、美术和策划的 Windows 桌面工作区。它把游戏试玩、素材处理、AI 助手（Agent）和版本管理放在同一扇窗口里。

你可以从模板开始，也可以打开自己的项目文件夹。比如，试玩时发现玩家总是漏掉一个道具，就在旁边的资产库里找到它，在图上圈出问题，交给 Agent 协助修改。回到游戏里验证效果，再决定要提交哪些改动。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/workspace.png">
  <img src="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/workspace-light.png" alt="Game Sparker 分屏工作区。左侧是像素农场的素材，右侧正在横屏试玩，1 号地的胡萝卜已经成熟">
</picture>

*同一个《像素农场》工程。左边是农夫、地块和道具图集，右边是正在运行的游戏。*

[下载安装](#下载安装) · [创建工程](#创建工程) · [第一次试玩](#第一次试玩) · [处理素材](#处理素材) · [批注与 Agent](#用批注和-agent-沟通) · [白板与生成](#白板与生成) · [3D 预览](#查看-3d-模型) · [版本管理](#版本管理) · [更新与常见问题](#更新与常见问题)

## 下载安装

1. 打开 **[最新正式版](https://github.com/SidneyArt/GameSparker-Releases/releases/latest)**，在 **Assets** 中下载 `GameSparker-Setup-<版本号>.exe`。如果只看到标题，点 **Assets** 展开附件。
2. 运行安装程序，按向导完成安装，打开 **Game Sparker**。`windows-x64.json` 供应用检查更新，**Source code** 压缩包也不需要下载。
3. 第一次打开时，可以在新手引导点 **跳过**，直接体验本机模板。稍后按 `Ctrl+,` 打开设置，可以切换语言、调整深浅色主题，或重新进入新手引导。

**下载和更新无需登录 GitHub 或 Game Sparker，也不用安装 GitHub 命令行工具。** 试玩内置工程、查看图集、裁图和检查模型都可以先不接入 AI。第三方模型和远程服务可能需要自己的账号、密钥或额度。

## 创建工程

点击左上角的 Game Sparker 标志回到主页。第一次用，建议从**像素农场**开始。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/templates.png">
  <img src="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/templates-light.png" alt="从模板开始创作，依次为像素农场、窗畔晨昏、糖果三消，右上角可新建工程">
</picture>

| 主页入口 | 建议先试一件事 |
| --- | --- |
| **像素农场** | 走一遍种植和出售流程，拆出一张道具图 |
| **窗畔晨昏** | 改变 3D 场景光照，查看睡猫的动作和贴图 |
| **糖果三消** | 在竖屏下交换糖果，检查触控和布局 |
| **新建工程** | 选择现有工程根目录，保留目录现状，打开自己的文件 |

**用模板建项目**，填入项目名称，例如“夏日农场”，选 **本机 → 选择目录**，指定一个**父目录**。只想试玩时，版本管理保持 **不启用**，点 **创建模板工程**。应用会在父目录下新建同名文件夹。已有工程则选择工程目录本身。

在工作区找到 `index.html`。若页签已经关闭，在 **资产库** 根目录双击该文件。要复现页首的布局，右键点 **资产库** 页签，选 **移到左栏**，让试玩页留在右边。

[查看建项对话框、横竖屏和真机预览步骤 →](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/README.md#安装与建项)

## 第一次试玩

在《像素农场》里赚到第一笔 **16 金币**，就能确认种植、拾取和交易这几步都走通了。

1. 点最上方的 1 号地，等农夫靠近。选 **胡萝卜**，点 **播种**，再点 **浇水**。
2. 成熟后点 **收获**。看左图，菜筐还在地上。**再点一次菜筐**，让农夫带着它走。
3. 点红房子或商店牌，选 **出售 · 16 金币**。第一次成功出售后，余额会从 0 变成 16。

| 收获后还要拾取 | 拿到商店出售 |
| --- | --- |
| ![菜筐落在 1 号地，左下角提示点击地上的菜筐拾取](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/basket.png) | ![农场商店右上方出现出售 16 金币的绿色按钮](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/sell.png) |

如果点完“收获”就去商店，会发现没有出售按钮。怎样让玩家更容易注意到地上的菜筐？先找到它用的是哪张图。

## 处理素材

按 `Ctrl+Shift+E` 打开 **资产库**，进入 **素材** 文件夹，按 `Ctrl+K` 搜索“农具”。选中 `农具与界面图集.png`，在右侧查看尺寸、标签和描述。自己的素材可以用 **导入素材** 添加，也可以直接拖进文件列表。

![农场资产库中的七张素材和图集详情，可用颜色、标签、尺寸、批注、日期、类型或格式筛选](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/library.png)

双击图集，打开 **小工具 → 图像裁剪工具**。这张图有 4 列、5 行，菜筐在第三行第二格。将宽高都设为 `144`，输入 `X = 144`、`Y = 288`，点 **对比**。

![裁剪对比。左边定位图集第三行第二格，右边预览带透明背景的完整菜筐](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/crop.png)

文件名填“菜筐”，点 **保存为新图片**。回到资产库，应能同时看到原图集和 `144 × 144` 的 `菜筐.png`。原游戏仍然使用图集，单独裁出的图片可以交给美术、加进白板或用作参考。

### 再做一段两秒动画

想一次拆出整张图集，可以在资产库右键 **新建白板**。用 **添加文件** 放入原图集，选中它，点 **宫格切分**。输入 **4 列、5 行**，确认预览对齐后选 **保存并添加到白板**，就能得到 20 张小图。

| 白板上的拆分结果 | 前四张合成的 GIF |
| --- | --- |
| ![原图集连接到 20 张独立小图，第一行记录了胡萝卜的四个生长阶段](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/grid-output.png) | <img src="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/growth.gif" width="144" alt="白板直接导出的动画，胡萝卜从土壤中发芽、长叶、成熟"> |

点空白处清除选择，按住 `Shift` 依次选取第一行的四张图，点 **帧动画 → 合并 GIF**，每秒帧数设为 **2**。预览后保存，就能得到上面的生长动画。整个过程无需调用生成服务。

[查看切图、帧顺序和音频剪辑的逐步图解 →](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/Assets.md#把图集变成生长动画)

## 用批注和 Agent 沟通

回到原图集的预览，打开 **画面批注**，框住菜筐，点编号写下观察。点 **保存批注** 留给下次查看，或点 **引用到会话** 把标记带进 Agent 输入框。

<p align="center"><img src="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/comment.png" width="590" alt="图集上的红框和批注 1 指明了玩家容易漏看的收获物"></p>

发消息前，确认输入区中有图集和批注，选择支持图片的模型。可以先让 Agent 提建议。

> 请看批注 1。玩家有时收获后就直接去商店。请给出两种让人注意到菜筐的办法，不改原图。说明提示什么时候出现、什么时候消失，以及怎样避免遮挡操作按钮。先给方案，不改文件。

<img src="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/agent-reference.png" width="508" alt="会话草稿中同时附有图集和画面批注，已选中示例模型，等待发送">

准备让 Agent 修改文件时，先备份或提交当前进度，再说明允许修改的范围。改完重复一次收获、拾取、出售，检查提示有没有及时消失，售价是否仍为 16。

### 模型在哪里配

按 `Ctrl+,` 打开设置。在 **主机配置** 下选本机或实际运行工程的主机，按要做的事进入对应页面。

| 设置入口 | 使用场景与操作 |
| --- | --- |
| **智能体供应商** | 对话、读图、改代码。展开 Game Sparker，选 **快捷接入** 或 **添加模型供应商**，按服务要求配置后勾选会话模型 |
| **服务模型** | 自动打标、按描述找素材。展开 **资源打标** 或 **语义搜索**，连接相应的视觉或向量服务 |
| **资源生成模型** | 生成图像、视频、3D 和音频。先展开类型，再展开服务商，填写配置、启用并保存，选择默认模型 |

<img src="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/providers.png" width="720" alt="示例供应商列出三个会话模型，用户仅勾选图文和文本两个模型，顶部显示未就绪">

这里的 **已启用 2/3** 表示从三个模型中选了两个。顶部还有 **未就绪**，需要继续检查登录或配置。示例名称不提供实际服务。密钥请填在配置页，避免写进聊天、工程或白板。

[如何启用单个会话模型](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/Models.md#选择会话模型) · [从空文件夹做一个小游戏](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/Models.md#从空文件夹做一个小游戏)

## 白板与生成

白板是保存在工程里的 `.canvas` 文件。你可以把文字说明、参考图和不同方案摆在一起，用连线标明谁引用了哪份素材。只做整理时，无需发送生成请求。

1. 在资产库空白处右键，选 **新建白板**。点顶部 **添加文件**，放入刚裁好的 `菜筐.png`。
2. 选中图片，点 **引用并生成 → 生成 3D 模型**。图片会连到一张生成卡片。
3. 核对参考图、说明和模型。没有可用模型时点 **配置模型**。若服务支持文字提示，可以描述木板、叶片和底面。确认后在卡片上点 **生成**，完成后用 **查看结果** 找到输出。

![白板左侧是菜筐 PNG，右侧的 3D 模型节点已引用图片，并填好形状和材质说明](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/board-3d.png)

*图为提交前的示例。真实请求可能将参考素材和提示词发送给所选服务商，并产生费用。请先确认资料可共享，且你接受相关计费。*

想从空白开始，可打开 **素材模板**，选角色、帧动画、地图、道具等预设。添加预设后可以先编辑内容。顶部 **生成素材** 还提供文字、图片、视频、3D 模型与动画、配音、音效、音乐和转写入口，实际可用项取决于服务配置。

![白板素材模板的 2D 分类，展示角色、帧动画、地图、道具、生物、场景、换装和特效](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/asset-templates.png)

[学习用模板安排九格图标，查看各类输入要求和任务恢复方法 →](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/Models.md#从素材模板开始)

## 查看 3D 模型

选择《窗畔晨昏》模板，先在场景右上角打开 **画面设置**，取消时间同步、调整场景时间，看看台灯和窗光如何改变画面。想单独检查猫的动作，去资产库搜索“睡猫”，打开 `睡猫.glb`。

| 播放动画 | 对照颜色、法线和线框 |
| --- | --- |
| ![睡猫的舔爪动作在 0.99 秒处暂停，左下角显示网格统计](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/model.png) | ![多通道预览将同一只猫分区展示为基础颜色、法线和线框](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/model-channels.png) |
| 选 **Lick forepaw**，拖动时间轴检查爪子与脸的接触。 | 在 **视图设置** 选通道，打开 **多通道效果预览** 检查表面与网格。 |

[查看大图和逐帧检查方法 →](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/Assets.md#检查睡猫的动画和材质)

## 版本管理

把试玩发现记在 `游戏设计.md` 里，保存后按 `Ctrl+Shift+G` 查看差异。

- **Git** 工程在 **更改** 中点文件旁的 **＋** 暂存。确认差异和文件数，填写提交说明，点 **提交**。在 **提交历史** 核对。需要团队共享时，再推送到正确的远端。
- **SVN** 工程连接对应仓库和工作副本，勾选需要提交的文件。提交会写入所连接的仓库。
- **远程工程** 在 **设置 → 主机管理 → 添加主机** 配置 SSH，检测连接后再选择主机。版本工具、Agent 和模型服务都要在对应执行环境中可用。

[查看提交示例、SSH 设置、技能、插件、MCP 和快捷键 →](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/Workspace.md)

## 更新与常见问题

Windows 客户端启动时会静默检查更新，之后每两小时检查一次。也可以点左下角版本号，选 **检查更新**。有新版时可先看版本号、大小和说明，选择 **后台下载**。下载完成后，保存手头工作再点 **立即重启更新**，或选 **稍后更新** 保留安装包。

<img src="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/738396188a03969d690da6024aba269e6e8cfe45/images/updates.png" width="460" alt="软件更新弹窗显示当前版本、更新内容、在 GitHub 查看版本和检查更新">

**更新后版本号没变怎么办？** 先完全退出旧程序，从[最新发布页](https://github.com/SidneyArt/GameSparker-Releases/releases/latest)下载对应的 `.exe` 手动安装一次。从新安装的入口启动，再核对左下角版本号。旧版无法检查更新时也可用这个方法。

**生成中断，要重新付费生成吗？** 先看卡片状态。查询中断用 **重新查询**，已有结果待下载用 **重新下载**，未保存用 **重新保存**。如果服务商返回的地址无效，先核对原任务，不要连续提交。[按提示查找恢复办法](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/Models.md#生成中断后怎么办)

**在哪里看更多操作？** 在应用里按 `F1`，或查阅[常用快捷键](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/Workspace.md#常用快捷键)和[常见问题](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/Workspace.md#常见问题)。

---

*插图来自 Windows 版 v0.1.176 的内置模板和演示工程。版本号以[最新正式版](https://github.com/SidneyArt/GameSparker-Releases/releases/latest)为准。*

[下载 Windows x64 版](https://github.com/SidneyArt/GameSparker-Releases/releases/latest) · [完整图文手册](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/README.md) · [English](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/English.md) · [更新日志](./CHANGELOG.md)
