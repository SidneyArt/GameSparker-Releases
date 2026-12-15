# SparkCrate for Windows

**English** · [简体中文](./README.md) · [Official website](https://sidneyart.github.io/GameSparker-Releases/) · [Product overview](https://github.com/SidneyArt/GameSparker-Releases)

SparkCrate is a Windows workspace for managing digital assets and creating with AI. Keep each project’s files, boards and conversations together. You can start with a folder of artwork, a blank board or a game prototype.

## Start with one image

1. Open a project and drop an image into the library. Search by name, tag or media property. The next time you launch the app, it opens the library of your last successful project.
2. Select an image and open AI Studio. Choose a model, request four results and select Preview only. Compare the second image with the original, then save it as a new asset or place it on the whiteboard. A versioned project can keep a new version of the original.
3. To reuse a file, choose a version from another project. Copy it, attach it as a reference or keep a snapshot on the board. The original project stays separate.
4. Add optional shortcuts to a game, animation or video project. Export a copy, import it with the appropriate tool and bring the finished file back to the library. Removing a shortcut leaves the external files in place.

The desktop app was previously called Game Sparker. Existing project data and update settings stay in place. The installer keeps its original filename for compatibility. There is no new membership or activation step. Model and compute providers may charge for their services. Earlier screenshots show the previous name.

[Download for Windows x64](https://github.com/SidneyArt/GameSparker-Releases/releases/latest) · [Assets and animation](./Assets.en.md) · [Agents and generation](./Models.en.md) · [Projects and updates](./Workspace.en.md)

[Install](#install-and-choose-a-language) · [Play a template](#play-a-template) · [Crop a sprite](#extract-one-icon-without-changing-the-game) · [Inspect 3D assets](#check-a-model-in-motion) · [Connect a model](#choose-the-right-model-settings) · [Use the whiteboard](#work-from-a-reference-image) · [Save and update](#save-your-work-and-update)

## Install and choose a language

1. Open the [latest release](https://github.com/SidneyArt/GameSparker-Releases/releases/latest). Under **Assets**, download the Windows installer named `GameSparker-Setup-<version>.exe`. The JSON file is for the updater. GitHub’s source archives do not contain the desktop installer.
2. Run the installer and open SparkCrate. Explore the library and templates before setting up a model if you wish. Downloads and app updates require no GitHub account, GitHub CLI or SparkCrate sign-in.
3. To switch from Chinese, press `Ctrl+,` and select **外观 → 语言 → English**. The same screen lets you change the theme and adjust the font sizes for the workspace, agent and Markdown preview.

![English appearance settings showing language, theme and the three font size controls](./images/preferences-en.png)

The screenshots use the Windows v0.1.176 interface. The app can display English while project filenames, sample artwork and in-game text remain in Chinese. The examples below include the Chinese labels you will see inside the games.

## Play a template

Click the logo in the top left to return home. Choose **Pixel Farm** to follow this tutorial. **Dawn and Dusk by the Window** contains a 3D room and an animated cat. **Candy Match-3** is a good portrait layout test.

![The three templates on the English home screen, with New project in the top right](./images/templates-en.png)

1. Name the project “Summer Farm”. Choose **This device → Select Directory**. Select a **parent folder**. The app creates a new child folder with the project name.
2. Leave version control at **Do Not Enable** for a first run, or select Git if you have Git installed and want a history of your changes.
3. Click **Create from template**. Look for the `index.html` tab. If you close it, double-click the file in the project root in **Asset library**.

<img src="./images/create-en.png" width="536" alt="Create from template dialog waiting for a parent folder">

**Already have files?** Choose **New project** and select the existing project folder itself. Use **Keep the existing configuration** to retain its setup. If the game requires a dev server or engine, start it using the project instructions and open its preview URL in a browser tab.

### Sell a basket of carrots

Click the tilled plot and wait for the farmer. Choose carrot (**胡萝卜**), plant (**播种**) and water (**浇水**). When the crop is ready, harvest it (**收获**). Click the basket on the soil to pick it up, then click the red farmhouse or the shop sign (**商店**).

| Pick up the basket | Sell it at the shop |
| --- | --- |
| ![The harvested carrots are in a basket on the soil. Click the basket once more.](./images/basket.png) | ![The green button in the top row sells the basket for 16 coins.](./images/sell.png) |

Click **出售 · 16 金币**. On the first sale your balance should change from 0 to 16. If you cannot see the sell button, go back and check whether the basket is still on the ground.

### Test the layout

Right-click the **Asset library** tab and choose **Move to left pane**. Keep `index.html` on the right. Choose **Device size** to test a preset or custom viewport, then switch orientation. Check that the plot and shop controls are still easy to reach. Use **Preview on phone** on a trusted network for touch testing. Stop the preview afterwards and keep temporary links and QR codes private.

![English workspace showing seven files on the left and the running farm in a landscape preview on the right](./images/workspace-light-en.png)

## Extract one icon without changing the game

1. Press `Ctrl+Shift+E`. Open `素材` and search for `农具` with `Ctrl+K`. Double-click `农具与界面图集.png`, the 576 × 720 atlas containing the tools and shop icons.
2. Open **Small tool → Image crop tool**. The sheet has four columns and five rows. Set **Width** and **Height** to 144, then **X** to 144 and **Y** to 288. This selects the second icon in row three.
3. Choose **Compare**. Check the leaves and the corners of the crate. Enter `Basket` as the file name and choose **Save as new image**.

![The English crop tool compares the atlas with the selected 144 by 144 pixel basket](./images/crop-en.png)

Look for `Basket.png` alongside the original atlas. The game still uses its original sheet. To discuss the sprite, open **Visual annotation**, draw a box, click its number, add a note and select **Add to chat**. Check the attachments before sending.

> Players sometimes walk straight to the shop after harvesting. Suggest two ways to point out the basket without changing the artwork. Explain when each hint should disappear. Please leave the files unchanged for now.

### Make a two-second growth animation

Right-click the library background and create a **New whiteboard**. Use **Add File** to bring in the original atlas. Select it, choose **Split grid**, enter 4 columns and 5 rows, then choose **Save and add to whiteboard**. This creates 20 separate 144 × 144 images. The tenth shows the basket you just cropped.

![The original atlas connected to twenty new PNGs on the board, with the four growth stages in the top row](./images/grid-output.png)

Click empty space to clear the selection. Select the first image, hold `Shift` and click the other three in the top row. Choose **Frame animation → Compose GIF**. Put the four stages in order, set **Frames per second** to 2, preview and save. The result below came from the app’s own GIF export. No AI service is required.

<p align="center"><img src="./images/growth.gif" width="144" alt="A two-second loop showing soil, a shoot, a seedling and a mature carrot"></p>

**Check an audio cue.** In `audio`, open `harvest.mp3` to hear the harvest sound. To audition part of `music.mp3`, open **Quick Clip**, set the range to 5–8 seconds and preview it. Saving clips requires FFmpeg and FFprobe on the host running the workspace.

## Check a model in motion

Create **Dawn and Dusk by the Window**, search for `睡猫.glb` in the library and open it. Pick **Lick forepaw** in the animation list, pause near the one-second mark and scrub the timeline. Use the view settings to display mesh statistics, then compare the base color, normals and wireframe to investigate shading or deformation.

| Inspect a frame | Compare material and geometry |
| --- | --- |
| ![Animated cat paused during the Lick forepaw clip with mesh statistics on the left](./images/animation-en.png) | ![The same cat with base color and wireframe displayed side by side](./images/mesh-en.png) |

## Choose the right model settings

Press `Ctrl+,` and select the host that runs the project under **Host configuration**. Choose **This device** for a local project. Each of the following pages controls a different feature.

| Settings page | Use it for |
| --- | --- |
| **Agent providers** | Project conversations, image feedback and coding tasks |
| **Service models** | Asset tagging and semantic search |
| **Asset generation models** | Image editing, image generation, video, 3D and audio services |

Under **Agent providers → SparkCrate**, use an available preset or **Add Model Vendor**. Enter the provider’s API endpoint, protocol and required credentials. Choose **Get Available Models** or enter an exact model ID manually. Save, then enable only the models you want to see in the chat menu. Pick an image-capable model for visual notes. A model count shows what is enabled. It does not verify account access or availability.

![Two of three example models are checked. The host still reports that the provider is not ready.](./images/providers.png)

Start a new Agent chat, select the model and try a short question. Other agents may have their own installation and sign-in steps. Back up your work before authorizing file changes. Review the files and any tool permissions the agent requests.

**Privacy and cost.** A request can send prompts, reference files or project context to the selected service. Use only material you are allowed to share. Store API keys in provider settings and keep them out of prompts and project files. Providers may charge for tests and generation. All provider screenshots use examples and stop before a paid request.

## Work from a reference image

Right-click empty space in the asset library and choose **New whiteboard**. Use **Add File** to place `Basket.png` on the board. Select it and choose **Generate from reference → Generate 3D model**. The arrow connects the input to a generation card.

![A basket image linked to a 3D card, with a draft prompt and an example provider](./images/board-3d-en.png)

If the list is empty, choose **Configure models** and connect a compatible 3D service under **Asset generation models**. Save, return to the board and refresh the model list. Confirm the thumbnail, service and expected cost. For services that accept both text and images, describe the wooden slats, carrots and flat base. Submit once when ready.

- **Generate assets** also offers text, images, video, 3D animation, voice, sound effects, music and transcription. An animation needs a GLB file and at least one action. Transcription takes one audio file.
- If status polling fails, query the existing job again. Use **Retry download** or **Retry save** to retrieve a finished result where available. Stopping the wait in the app may leave a paid job running at the provider.
- If a result URL is unavailable, check the original provider job before submitting again. Keep signed URLs private.

## Save your work and update

Press `Ctrl+Shift+G` to open **Version control**. For Git, review the diff, stage the intended files with **+**, enter a message and submit. Check **Commit history**. Pushing to a remote is a separate action. For SVN, connect the matching working copy and select the files to submit. SVN commits go to the connected repository.

For an SSH workspace, open **Settings → Hosts → Add host**, enter your configured SSH destination and test the connection. Select that host when creating a remote project. Model configuration, tools and credentials must be available on the execution host.

The Windows client checks for updates at startup and every two hours. Click the version number in the lower left and choose **Check for updates** to check manually. Choose **Download in background**, then **Update later** or **Restart and update**. Save documents and finish pending work before restarting. Check the installed version after relaunch.

If an older installation cannot update, close it and run the installer from the [latest public release](https://github.com/SidneyArt/GameSparker-Releases/releases/latest) once. Never run a package that fails verification.

---

[Download SparkCrate](https://github.com/SidneyArt/GameSparker-Releases/releases/latest) · [All releases](https://github.com/SidneyArt/GameSparker-Releases/releases) · [中文图文手册](./README.md)
