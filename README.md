# SparkCrate

**English** · [简体中文](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/README.zh-CN.md)

**[Download for Windows x64](https://github.com/SidneyArt/GameSparker-Releases/releases/latest)** · [Official website](https://sidneyart.github.io/GameSparker-Releases/) · [Illustrated guide](https://sidneyart.github.io/GameSparker-Releases/guide/) · [Release history](https://github.com/SidneyArt/GameSparker-Releases/releases)

SparkCrate is a Windows workspace for managing digital assets and creating with AI. Keep each project’s files, boards and conversations together. You can start with a folder of artwork, a blank board or a game prototype.

## Start with one image

1. Open a project and drop an image into the library. Search by name, tag or media property. The next time you launch the app, it opens the library of your last successful project.
2. Select an image and open AI Studio. Choose a model, request four results and select Preview only. Compare the second image with the original, then save it as a new asset or place it on the whiteboard. A versioned project can keep a new version of the original.
3. To reuse a file, choose a version from another project. Copy it, attach it as a reference or keep a snapshot on the board. The original project stays separate.
4. Add optional shortcuts to a game, animation or video project. Export a copy, import it with the appropriate tool and bring the finished file back to the library. Removing a shortcut leaves the external files in place.

The desktop app was previously called Game Sparker. Existing project data and update settings stay in place. The installer keeps its original filename for compatibility. There is no new membership or activation step. Model and compute providers may charge for their services. Earlier screenshots show the previous name.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/workspace-dark-en.png">
  <img src="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/workspace-light-en.png" alt="SparkCrate with the Pixel Farm assets on the left and a running landscape preview on the right">
</picture>

*Pixel Farm in two panes. The sprites on the left make up the scene you can play on the right.*

[Install](#install) · [Start a project](#start-a-project) · [Playtest](#playtest-the-first-harvest) · [Edit artwork](#edit-artwork) · [Ask an agent](#ask-an-agent) · [Whiteboard](#work-on-a-whiteboard) · [3D preview](#inspect-a-3d-model) · [Version control](#review-and-save-changes) · [Updates](#update-sparkcrate)

## Install

1. Go to the **[latest release](https://github.com/SidneyArt/GameSparker-Releases/releases/latest)** and expand **Assets**. Download `GameSparker-Setup-<version>.exe` for Windows x64.
2. Run the installer and open **SparkCrate**. The app uses `windows-x64.json` to check for updates. The source archives on GitHub do not contain the installer.
3. You can open a project or sample before setting up an agent. Press `Ctrl+,` to open **Settings → Appearance** and choose your language and theme. If the interface opens in Chinese, select **外观 → 语言 → English**.

You can download and update without signing in to GitHub or SparkCrate, and without installing the GitHub CLI. The sample projects, image tools and 3D previews work without an AI provider. External services may require an account or API key and may charge for requests.

## Start a project

Click the SparkCrate logo at the top left to return home. Pick a template or choose **New project** to work with an existing folder.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/templates-dark-en.png">
  <img src="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/templates-en.png" alt="Start with a template shows Pixel Farm, Dawn and Dusk by the Window and Candy Match-3">
</picture>

| Start here | Try this first |
| --- | --- |
| **Pixel Farm** | Harvest a crop, sell it at the shop and find the matching sprite. |
| **Dawn and Dusk by the Window** | Change the lighting in a 3D room and inspect the animated cat. |
| **Candy Match-3** | Swap two candies in portrait mode and check the touch targets. |
| **New project** | Open your own project folder and keep its existing configuration. |

For a template, enter a name, choose **This device → Select Directory** and pick a **parent folder**. SparkCrate creates a new folder with the project name inside it. For an existing project, select the folder that already contains your files.

Open `index.html` in the asset library to run a template again. To match the layout above, right-click the **Asset library** tab, choose **Move to left pane** and keep the preview on the right.

[Follow the illustrated setup guide →](https://sidneyart.github.io/GameSparker-Releases/guide/#play-a-template)

## Playtest the first harvest

Try one complete transaction in Pixel Farm. The sample artwork, filenames and in-game text retain their original Chinese labels when you switch the workspace to English.

1. Click the tilled plot and wait for the farmer to approach. Select carrot (**胡萝卜**), then plant (**播种**) and water (**浇水**).
2. Click harvest (**收获**) once the crop is ready. **Click the basket on the ground** to pick it up.
3. Click the red farmhouse or shop sign (**商店**). Choose **出售 · 16 金币** to sell the basket. Your first sale takes the balance from 0 to 16 coins.

| Pick up the basket | Sell it at the shop |
| --- | --- |
| ![The basket is still on the plot after harvest. Click it once to collect it.](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/basket.png) | ![The green button in the upper right of the shop offers 16 coins for the basket.](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/sell.png) |

Missed that second click? There is a useful design question here. How could the game make the basket easier to spot without covering the next plot?

## Edit artwork

Press `Ctrl+Shift+E`, open the `素材` folder and use `Ctrl+K` to find `农具与界面图集.png`. Select the file to see its dimensions, palette, tags and description. For your own files, choose **Import assets** or drag them into the list.

![The farm atlas selected in the asset library, with its tags and a description in the details panel](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/library-en.png)

Double-click the atlas. Choose **Small tool → Image crop tool**. The basket occupies the second cell in row three. Set both dimensions to `144`, then enter `X = 144` and `Y = 288`. Click **Compare**.

![The crop tool previews the selected basket beside the full atlas](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/crop-en.png)

Enter `Basket` and choose **Save as new image**. You now have a transparent `144 × 144` PNG to use as a reference. The game continues to use the original atlas.

### Make a two-second animation

Right-click empty space in the library and choose **New whiteboard**. Choose **Add File**, select the original atlas and use **Split grid**. Enter **4 columns** and **5 rows**. Check the grid and choose **Save and add to whiteboard**.

| Twenty separate sprites | The first four in motion |
| --- | --- |
| ![The first four sprites on the board are the stages of carrot growth](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/grid-output.png) | <img src="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/growth.gif" width="144" alt="A carrot sprouts and grows over a two-second loop exported from SparkCrate"> |

Select the four images in the top row with `Shift`, choose **Frame animation → Compose GIF** and set **Frames per second** to 2. Preview and save to get the animation above. No generation service is needed.

[See the grid, GIF and audio editing walkthroughs →](https://sidneyart.github.io/GameSparker-Releases/guide/assets/#split-a-sheet-and-make-a-gif)

## Ask an agent

Open the original atlas and choose **Visual annotation**. Draw a box around the basket, click its number and write down what happened during the playtest. Save the annotation for later or choose **Add to chat** to bring it into the Agent panel.

<p align="center"><img src="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/comment.png" width="555" alt="A numbered comment on the harvest basket in the sprite atlas"></p>

Select an image-capable chat model and check the attachments. You could start with this request.

> Players sometimes go straight to the shop after harvesting. Suggest two ways to draw attention to the basket without changing the sprite. Explain when each hint should appear and disappear. Leave the files unchanged for now.

Before allowing file edits, commit or back up the current project. After a change, replay the harvest. Check that the hint disappears on pickup and that the basket still sells for 16 coins.

### Choose a model

Press `Ctrl+,` and select the host running the project under **Host configuration**.

| Settings page | What it controls |
| --- | --- |
| **Agent providers** | Conversations, image feedback and coding. Expand SparkCrate, connect a provider and select the models you want to use. |
| **Service models** | Automatic tagging and semantic search in the asset library. |
| **Asset generation models** | Services for image, video, 3D and audio tasks. Expand a category and a provider, save its settings and choose a default model. |

![Two of three example chat models are enabled. The provider still needs a working connection.](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/providers.png)

A count like **2/3 enabled** tells you how many models are selected. Check provider readiness and account access separately. Keep API keys in the provider settings and out of chat, project files and screenshots.

[Set up a provider](https://sidneyart.github.io/GameSparker-Releases/guide/models/#connect-an-agent) · [Build a small game in an empty project](https://sidneyart.github.io/GameSparker-Releases/guide/models/#start-from-an-empty-folder)

## Work on a whiteboard

A whiteboard is a `.canvas` file in your project. Place notes, images and design alternatives next to each other. Connections show which reference a card uses. You can arrange the board without sending a request.

1. Choose **Add File** on the board and place the single basket image you cropped.
2. Select the image and choose **Generate from reference → Generate 3D model**.
3. Check the thumbnail, model and prompt. If the card has no model, use **Configure models** to connect a compatible service.

![A cropped basket connected to a 3D card with a draft describing the wooden slats, leaves and flat base](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/board-3d-en.png)

*This example stops before submission. Generation can send your prompt and references to an external service and incur charges.* When ready, select **Generate** once and follow the job on the card.

You can also start with **Asset templates**. Add a character, map or prop preset and edit it on the board. The **Generate assets** menu includes writing, images, video, 3D models and animation, voice, sound effects, music and transcription. Available options depend on your providers.

![The 2D template gallery includes characters, animation, maps, props, creatures, scenes, skins and effects](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/asset-templates-en.png)

[Look up inputs and recover interrupted jobs →](https://sidneyart.github.io/GameSparker-Releases/guide/models/#inputs-by-task)

## Inspect a 3D model

Open **Dawn and Dusk by the Window**. Adjust the scene time in the game’s picture settings to compare window light with lamplight. To inspect the cat separately, find `睡猫.glb` under `models` in the library.

| Scrub an animation | Inspect the mesh |
| --- | --- |
| ![The cat paused one second into the Lick forepaw animation](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/animation-en.png) | ![A split view of the cat with base color and wireframe channels](https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/mesh-en.png) |
| Pick **Lick forepaw**. Move the playhead to inspect the contact between paw and face. | Use **View Settings** to choose channels and turn on **Multichannel Effects Preview**. |

[Learn how to review 3D assets →](https://sidneyart.github.io/GameSparker-Releases/guide/assets/#inspect-a-3d-model)

## Review and save changes

Add a playtest note to `游戏设计.md` and press `Ctrl+Shift+G` to inspect the changes.

- **Git** — stage the intended files with **+**, review the diff and commit. Check the entry in **Commit history**. Push separately when you want to share it.
- **SVN** — connect a matching working copy and select files to submit to the repository.
- **Remote projects** — add a host under **Settings → Hosts**, test the SSH connection and choose the host when creating the project. Check that the tools and providers you need are available there.

[Read about remote projects, extensions and shortcuts →](https://sidneyart.github.io/GameSparker-Releases/guide/workspace/)

<a id="update-game-sparker"></a>
## Update SparkCrate

The Windows client checks at startup and every two hours. Click the version number at the lower left to check manually. Review the release details, choose **Download in background**, then **Update later** or **Restart and update**. Save your work first.

<img src="https://raw.githubusercontent.com/SidneyArt/GameSparker-Releases/81c6140bca4db45858af2d4a52e726c72d7bd1ef/images/updates-en.png" width="460" alt="Software update dialog with release notes and a manual check button">

**Still on an older version?** Close the app completely, run the installer from the [latest release](https://github.com/SidneyArt/GameSparker-Releases/releases/latest) once and check the version after relaunch.

**Did a generation job stop?** Check the status of the original job before paying for another. Use **Re-Query**, **Retry download** or **Retry save** as appropriate. [Find the right recovery step](https://sidneyart.github.io/GameSparker-Releases/guide/models/#recover-a-generation-job).

**Need help with a shortcut?** Press `F1` in the app or open the [keyboard reference](https://sidneyart.github.io/GameSparker-Releases/guide/workspace/#keyboard-shortcuts).

---

*Screenshots use Windows v0.1.176 and sample projects. The [latest release](https://github.com/SidneyArt/GameSparker-Releases/releases/latest) always lists the current installer.*

[Website](https://sidneyart.github.io/GameSparker-Releases/) · [User guide](https://sidneyart.github.io/GameSparker-Releases/guide/) · [Offline guides](https://github.com/SidneyArt/GameSparker-Releases/archive/refs/heads/codex/guide.zip) · [简体中文](https://github.com/SidneyArt/GameSparker-Releases/blob/codex/guide/README.zh-CN.md)
