# SparkCrate for Windows

**English** · [简体中文](./README.md) · [Official website](https://sparkcrate.app/) · [Product overview](https://github.com/SidneyArt/SparkCrate-Releases)

SparkCrate is a Windows workspace for managing digital assets and creating with AI. Keep each project’s files, boards and conversations together. You can start with a folder of artwork, a blank board or a game prototype.

## Start with one image

1. Open a project and drag images into its library. Each file gets its own card. Search by name, tag, color or type. Launching SparkCrate again opens the last available project library.
2. Right-click an image and choose AI Studio, or open a blank Studio tab with the + button on the tab bar. Connect your model, select Preview only and compare results. Save a new asset, add a version where supported or place a result on a whiteboard.
3. Select a file or drag a box around several. Right-click and choose Copy to project or Move to project, then pick a project and folder. Name conflicts get a number. A move verifies copies before removing sources. Only current files transfer. Tags and earlier versions stay with the source.
4. To reference a specific version, right-click empty space in the destination library and choose Get assets from another project. Add it as an AI reference, an independent copy or a whiteboard snapshot.
5. Choose + beside Shortcuts and open External projects and delivery. Add a game, animation or video project or an ordinary folder. Export a copy and import it with the original tool. Removing a shortcut leaves external files in place.

The desktop app was previously called Game Sparker. Existing project data and update settings stay in place. The installer keeps its original filename for compatibility. There is no new membership or activation step. Model and compute providers may charge for their services. Earlier screenshots show the previous name.

[Download for Windows x64](https://github.com/SidneyArt/SparkCrate-Releases/releases/latest) · [Assets and animation](./Assets.en.md) · [Agents and generation](./Models.en.md) · [Projects and updates](./Workspace.en.md)

[Install](#install-and-choose-a-language) · [Play a template](#play-a-template) · [Crop a sprite](#extract-one-icon-without-changing-the-game) · [Inspect 3D assets](#check-a-model-in-motion) · [Connect a model](#choose-the-right-model-settings) · [Use the whiteboard](#work-from-a-reference-image) · [Save and update](#save-your-work-and-update)

## Start with work you can edit

Choose a template on Home, select a parent folder and click **Create from template**. Each opens as an independent project with its own assets and notes. All six work offline. Updates leave your projects alone. Create a fresh copy to see the new designs.

![The six project templates on Home](./images/start-en.webp)

Try the first template, Pixel Farm. Plant carrots, sell your harvest and find the matching sprite sheet in the project library. [Play Pixel Farm](#pixel-farm)

### Sky Post

1. Open the PSD in the 源稿 folder. The puffin and two skies have separate layers. In **Quick edit**, choose **Night flight**. The lighthouse lights up and the scarf and satchel stay in place.
2. Change the name, route and message. Select **Preview collection** to check the character sheet, postcard and expression study. Change the name once for all three. For a different character, replace the flight pose, turnaround and expressions separately. Swatches record the palette.
3. Enlarge a print or download one PNG. Send the set to a new board for a snapshot you can compare later. The postcard and expression study use the relevant template layers. Extra layers you add to the sheet stay on that sheet.

![The flying puffin and each sky on separate layers](./images/layered-tree-en.webp)

![Character sheet, postcard and expression study from one PSD](./images/collection-en.webp)

To try a rainy flight, open **创作白板.canvas** and follow the link from the lighthouse to the rain prompt. Only the landscape feeds the prompt. Check the reference before you choose a model and start the job. Replace the day or night backdrop in the PSD to use your new sky throughout the set.

![The source puffin, island, optional rain prompt and postcard proofs](./images/board-sky-post-en.webp)

### Yuzu Fizz

1. In **Quick edit**, click the product thumbnail to insert a transparent cutout. Edit the series name, script headline, subtitle and footer. The label is part of the product photo. The yellow brushstroke has its own layer.
2. Lock the product and series name. Compare **Coast**, **Pool** and **Sunlight**. Open Layers to move the slice or hide the splash. With a configured model, choose **AI background only** to send just the active backdrop.
3. Open **Compare layouts** to check the 1600 × 900 banner, 1080 × 1080 square and 1080 × 1440 poster. Make final adjustments after selecting a size. Download all three PNGs as a ZIP or put snapshots on a new board.
4. To hand off a layered file, choose a size and export a PSD. All four text layers stay editable. SparkCrate includes the script font. Before editing a headline or character name in Photoshop, download the font and license from the export dialog and install Zhi Mang Xing. Without it the artwork may look right until you edit the text, when Photoshop may substitute another face.

![The can, slice, script headline and backgrounds in a layered design](./images/layered-ad-en.webp)

![Compare the banner, square and poster before delivery](./images/compare-en.webp)

**Where to save.** Quick edit and Layers share the local PSD draft. Each project contains **创作白板.canvas** with sources, finished prints and an optional background prompt. Opening it never starts a model. Open **index.html** for a separate offline proof or a borderless Sky Post illustration. Save the PNG before closing that page. It does not change the PSD.

View examples　[Yuzu Fizz board](./images/board-yuzu-campaign-en.webp) · [Offline proof sheet](./images/yuzu-campaign-en.webp) · [Sky Post postcard](./images/airmail-en.webp)

### Tide Radio

Open `index.html` and click a waveform to seek. Solo a stem with **S** or mute it with **M**. Compare **Original**, **Voiceover** and **After dark**, then balance the four faders. Click **Save WAV to library** to export the complete 24-second mix as 44.1 kHz, 16-bit stereo.

![Four stems with waveform, solo and volume controls](./images/tide-radio-en.webp)

[Layer editing guide](./Assets.en.md#layered-artwork-and-selective-ai-edits)

### From an image to AI Studio

Right-click an image and choose **AI Studio** or open a blank tab. Compare previews before adding anything to the library.
![Editing an illustration in AI Studio](./images/studio-en.webp)

![Copy to project](./images/copy-en.webp)

## Install and choose a language

1. Open the [latest release](https://github.com/SidneyArt/SparkCrate-Releases/releases/latest). Under **Assets**, download the Windows installer named `GameSparker-Setup-<version>.exe`. The JSON file is for the updater. GitHub’s source archives do not contain the desktop installer.
2. Run the installer and open SparkCrate. Explore the library and templates before setting up a model if you wish. Downloads and app updates require no GitHub account, GitHub CLI or SparkCrate sign-in.
3. To switch from Chinese, press `Ctrl+,` and select **外观 → 语言 → English**. The same screen lets you change the theme and adjust the font sizes for the workspace, agent and Markdown preview.

![English appearance settings showing language, theme and the three font size controls](./images/preferences-en.png)

The template walkthrough uses SparkCrate 0.2.5. The app can display English while project filenames, sample artwork and in-game text remain in Chinese. The examples below include the Chinese labels you will see inside the games.

## Play a template

Click the logo in the top left to return home. Choose **Pixel Farm** to follow this tutorial. **Dawn and Dusk by the Window** contains a 3D room and an animated cat. **Candy Match-3** is a good portrait layout test.

1. Name the project “Summer Farm”. Choose **This device → Select Directory**. Select a **parent folder**. The app creates a new child folder with the project name.
2. Leave version control at **Do Not Enable** for a first run, or select Git if you have Git installed and want a history of your changes.
3. Click **Create from template**. Look for the `index.html` tab. If you close it, double-click the file in the project root in **Asset library**.

**Already have files?** Choose **New project** and select the existing project folder itself. Use **Keep the existing configuration** to retain its setup. If the game requires a dev server or engine, start it using the project instructions and open its preview URL in a browser tab.

### Sell a basket of carrots

### Pixel Farm

1. Select plot 1 and wait for the farmer. Choose carrot (胡萝卜), plant (播种), then water (浇水). The actions change with the plot. Wait for the crop to mature or fertilize it once.
2. Harvest (收获). Pick up the basket next to the plot or use 拾取. Head to the store with 去商店 or click the red farmhouse.
3. Sell (出售) the first basket for 16 coins. Buy another plot or save for a fruit tree, a pond or a hive in 设施. When fishing, wait for the exclamation mark before reeling in.

![The first basket is ready to pick up](./images/harvest.webp)

![Selling the first basket at the red farmhouse](./images/sale.webp)

![Fishing in the newly unlocked pond](./images/fishing.webp)

### Test the layout

Right-click the **Asset library** tab and choose **Move to left pane**. Keep `index.html` on the right. Choose **Device size** to test a preset or custom viewport, then switch orientation. Check that the plot and shop controls are still easy to reach. Use **Preview on phone** on a trusted network for touch testing. Stop the preview afterwards and keep temporary links and QR codes private.

### Candy Match-3

Slide the blue square on the first row down one cell to align three stars. Score 420 in 10 moves, then collect 9 hearts in 12 moves and 13 stars in 14 moves. Invalid swaps cost no moves. Cascades count toward the goal.

Use **Device size** to switch between landscape and portrait. Check the first hint, the bottom row and the restart control. You can also play with a keyboard.

![First move and target on the opening board](./images/match-board.webp)

### Dawn and Dusk by the Window

Requires WebGL 2. Compare daylight (日光), dusk (黄昏) and night (入夜) using the controls at bottom left. Choose 实时 to follow local time. Click the lamp to switch it on and tap the cat bed to interact.

Open the inventory (物品栏), pick a stack of books or a vase and click the cabinet top to place it. Drag an object to move it and turn the ring to rotate. Use the clean view control to hide tools. Press **Esc** to return.

![The cat and rotation control at dusk](./images/room-cat.webp)

## Extract one icon without changing the game

1. Press `Ctrl+Shift+E`. Open `素材` and search for `农具` with `Ctrl+K`. Double-click `农具与界面图集.png`, the 576 × 720 atlas containing the tools and shop icons.
2. Open **Small tool → Image crop tool**. The sheet has four columns and five rows. Set **Width** and **Height** to 144, then **X** to 144 and **Y** to 288. This selects the second icon in row three.
3. Choose **Compare**. Check the leaves and the corners of the crate. Enter `Basket` as the file name and choose **Save as new image**.

![The English crop tool compares the atlas with the selected 144 by 144 pixel basket](./images/crop-en.png)

Look for `Basket.png` alongside the original atlas. The game still uses its original sheet. To discuss the sprite, open **Visual annotation**, draw a box, click its number, add a note and select **Add to chat**. Check the attachments before sending.

> Players sometimes walk straight to the shop after harvesting. Suggest two ways to point out the basket without changing the artwork. Explain when each hint should disappear. Please leave the files unchanged for now.

### Make a two-second growth animation

Right-click the library background and create a **New whiteboard**. Right-click the empty board and choose **Add media or other files** to bring in the original atlas. Select it, choose **Split grid**, enter 4 columns and 5 rows, then choose **Save and add to whiteboard**. This creates 20 separate 144 × 144 images. The tenth shows the basket you just cropped.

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

Right-click empty space in the asset library and choose **New whiteboard**. Right-click the empty board and choose **Add media or other files** to place `Basket.png` on the board. Select it and choose **Generate from reference → Generate 3D model**. The arrow connects the input to a generation card.

![A basket image linked to a 3D card, with a draft prompt and an example provider](./images/board-3d-en.png)

If the list is empty, choose **Configure models** and connect a compatible 3D service under **Asset generation models**. Save, return to the board and refresh the model list. Confirm the thumbnail, service and expected cost. For services that accept both text and images, describe the wooden slats, carrots and flat base. Submit once when ready.

- **Generate assets** also offers text, images, video, 3D animation, voice, sound effects, music and transcription. An animation needs a GLB file and at least one action. Transcription takes one audio file.
- If status polling fails, query the existing job again. Use **Retry download** or **Retry save** to retrieve a finished result where available. Stopping the wait in the app may leave a paid job running at the provider.
- If a result URL is unavailable, check the original provider job before submitting again. Keep signed URLs private.

## Save your work and update

Press `Ctrl+Shift+G` to open **Version control**. For Git, review the diff, stage the intended files with **+**, enter a message and submit. Check **Commit history**. Pushing to a remote is a separate action. For SVN, connect the matching working copy and select the files to submit. SVN commits go to the connected repository.

For an SSH workspace, open **Settings → Hosts → Add host**, enter your configured SSH destination and test the connection. Select that host when creating a remote project. Model configuration, tools and credentials must be available on the execution host.

The Windows client checks for updates at startup and every two hours. Open Settings → Software update and choose **Check for updates** to check manually. Choose **Download in background**, then **Update later** or **Restart and update**. Save documents and finish pending work before restarting. Check the installed version after relaunch.

If an older installation cannot update, close it and run the installer from the [latest public release](https://github.com/SidneyArt/SparkCrate-Releases/releases/latest) once. Never run a package that fails verification.

---

[Download SparkCrate](https://github.com/SidneyArt/SparkCrate-Releases/releases/latest) · [All releases](https://github.com/SidneyArt/SparkCrate-Releases/releases) · [中文图文手册](./README.md)
