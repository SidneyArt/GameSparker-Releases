# Assets and animation

**English** · [简体中文](./Assets.md) · [Official website](https://sidneyart.github.io/SparkCrate-Releases/)

[First project](./English.md) · [Agents and generation](./Models.en.md) · [Projects and updates](./Workspace.en.md) · [Product overview](https://github.com/SidneyArt/SparkCrate-Releases)

You can do every editing exercise in this chapter using the files in the built-in templates. Start in **Pixel Farm**. You will find the basket from the first harvest, mark a playtest issue and turn four stages of growth into a short animation.

## Find the right file

Press `Ctrl+Shift+E` to open **Asset library**. Open `素材` and press `Ctrl+K`. Search for `农具`, then select `农具与界面图集.png`. This is a 576 × 720 PNG with tools, buttons and crops. If the details on the right are missing, use **Toggle Details Panel**.

![The Pixel Farm atlas selected in the asset library. Its details show a color palette, tags and a description.](./images/library-en.png)

Choose **Add tag** next to Tags. Add a tag such as “shop”, then write a description that will help someone else find the file. For example, “Row 3, column 2 holds the basket that appears after harvesting.” Press `Ctrl+S` in the description field.

| What you remember | How to find it |
| --- | --- |
| A word from the filename | Open the folder and search with `Ctrl+K` |
| A color, shape or format | Combine the color, dimensions, type and format filters |
| A review note | Filter by annotations, then inspect the details of matching assets |
| Only a description | Configure [semantic search](./Models.en.md#tagging-and-semantic-search) and switch to AI mode |

To bring in your own files, open the destination folder and choose **Import assets** or press `Ctrl+I`. You can also drag files into the list. Press `F5` to refresh after saving from another application. If a file seems to be missing, clear the active filters and check the selected folder.

## Annotate a playtest issue

Open the atlas with a double-click or `Enter`. Zoom in, choose **Visual annotation** and draw a box around the basket in the third row. Click its number and add a note. The screenshot uses a Chinese example so you can match it to the original artwork.

<img src="./images/comment.png" width="590" alt="A red rectangle marked 1 isolates the basket in the sprite sheet">

Save the annotation for later, or choose **Add to chat** to include it with your message. For a visual review, pick a model that accepts images. Confirm that both the reference and the note appear in the draft.

> Players often leave for the shop while the basket is still on the ground. Suggest a hint that appears after harvest and disappears on pickup. Keep the shop sign and nearby plots visible. For now, leave the files alone.

Before authorizing a change, keep a copy of your project or [commit a baseline](./Workspace.en.md#make-a-git-commit). Test the change by repeating the harvest. Can you find the basket? Does the hint vanish as soon as you pick it up?

## Crop one icon

Return to the image preview and choose **Small tool → Image crop tool**. The atlas is four columns by five rows. Each square is 144 pixels wide and high. Coordinates start at zero in the top left.

| X | Y | Width | Height | Filename |
| --- | --- | --- | --- | --- |
| 144 | 288 | 144 | 144 | Basket |

Set the width and height first, then enter X and Y. Click **Compare**. Inspect the handles, leaves and base of the crate. The neighboring hoe and wooden sign should be outside the selection.

![Crop tool showing the original sheet on the left and a single basket on the right](./images/crop-en.png)

Choose **Save as new image**. The new `Basket.png` should be next to the atlas. Verify its 144 × 144 dimensions and check the edges against the dark, light and checkerboard backgrounds. The game still uses the original atlas.

The **Small tool** menu also offers the pixel art editor, outline editor and chroma key. Press `Ctrl+D` to make a copy before experimenting, then rename the copy with `F2`.

## Split a sheet and make a GIF

Right-click empty space in the library, choose **New whiteboard**, then right-click the empty board and choose **Add media or other files** to bring in the full atlas. Click the image and choose **Split grid**. Enter **4 columns** and **5 rows**. The preview should show 20 outputs and the lines should fall between the icons.

<img src="./images/grid.png" width="650" alt="Four columns and five rows on the original atlas. The blue lines separate twenty icons.">

Click **Save and add to whiteboard**. The files are numbered from left to right, then top to bottom. The tenth image matches the basket from the crop exercise.

![The original on the left connects to twenty individual image files on the whiteboard](./images/grid-output.png)

1. Click empty space to clear the selection. Select the first image, then hold `Shift` and click the other three in the top row.
2. Choose **Frame animation → Compose GIF**. Use the arrows to order the frames from bare soil through sprout and seedling to mature carrot.
3. Set **Frames per second** to **2**. Preview it, then save. A four-frame cycle plays for two seconds.

<img src="./images/frames.png" width="650" alt="Compose GIF shows the four stages in order and a rate of two frames per second">

The example below was exported by SparkCrate. You can also [open the GIF separately](./images/growth.gif).

<p align="center"><img src="./images/growth.gif" width="144" alt="A carrot grows from bare soil in a two-second loop"></p>

## Audition a sound

Open `audio` in Pixel Farm. Audition `harvest.mp3`, then open `music.mp3` to check whether the effect can be heard over the soundtrack.

In **Quick Clip**, set the start to **5 seconds** and the end to **8 seconds**. The waveform should show a three-second selection. Preview it before saving.

![The highlighted region spans three seconds of the background track](./images/audio.png)

You can preview a clip before FFmpeg and FFprobe are set up. To save a clip, make both tools available on the host running the workspace, then reopen Quick Clip.

## Inspect a 3D model

Create **Dawn and Dusk by the Window**. Open `models` in the asset library, find `睡猫.glb` and double-click it. Select **Lick forepaw** and pause near one second. Scrub the timeline to inspect the paw as it touches the cat’s face. Enable mesh statistics under **View Settings** to check the vertex, triangle and UV counts.

![The cat paused one second into the animation, with mesh statistics and the timeline visible](./images/animation-en.png)

Choose the base color and wireframe channels in **View Settings**, then turn on **Multichannel Effects Preview**. Zoom to inspect the silhouette and compare it with the mesh. Toggle the same control to return to the normal view.

![A split preview of the sleeping cat showing the texture and triangulated mesh](./images/mesh-en.png)

If stripes fail to line up, examine the base color at the seam. If the shape bends oddly during a pose, compare the wireframe at different frames. Files without animation clips still support material and geometry inspection.

---

[← First project](./English.md) · [Agents and generation →](./Models.en.md)
