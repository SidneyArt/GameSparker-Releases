# Agents and generation

**English** · [简体中文](./Models.md) · [Official website](https://sparkcrate.app/)

[First project](./English.md) · [Assets and animation](./Assets.en.md) · [Projects and updates](./Workspace.en.md) · [Product overview](https://github.com/SidneyArt/SparkCrate-Releases)

You can ask an agent to review a game, search your library by description or turn a reference into a new asset. Each task has its own settings. You can also use the whiteboard to organize references without connecting a service.

## Choose a host and a service

Press `Ctrl+,`. Under **Host configuration**, select **This device** for a local project, or the host that runs your remote workspace. Check the execution host shown at the top of the settings page.

| Task | Settings page | Where to use it |
| --- | --- | --- |
| Discuss an image, plan a change or work on game code | Agent providers | Model menu in the Agent panel |
| Tag assets or search by description | Service models | Asset library |
| Generate images, video, 3D or audio | Asset generation models | Whiteboard generation cards |

Check what you are sending and how the provider charges. A request may include prompts, project context and selected files. Keep credentials in the provider’s settings. Do not add them to chat messages, boards, screenshots or your project. Tests and generation may incur fees. The example names and addresses shown here are for illustration only.

## Favorite a model

Open the model menu below the prompt. Select the star at the end of a row. Favorites from all agents appear together at the top, with their source logos. Select a name to switch models or the star again to remove a favorite. With a keyboard, press Right to reach the star, Space to toggle it and Left to return to the name.

Projects in the same workspace on the same execution host share favorites. A model must still be configured and available to appear.

## Connect an agent

1. Under **Agent providers**, expand **SparkCrate** and enable it. Use **Quick connect** if a suitable preset is available. For manual setup choose **Add Model Vendor**.
2. Enter a display name and provider ID. Use the API endpoint, protocol and credentials specified by the provider.
3. Choose **Get Available Models**. If the service does not publish a list, add a model manually. Copy its exact model ID and give it a recognizable name.
4. Match input types and context limits to the actual model. To discuss screenshots or annotations, select a model that accepts images and enable image input.
5. Save the provider, then check the models that you want to appear in chat.

<img src="./images/provider-form.png" width="650" alt="A manual provider setup showing the endpoint, protocol, model ID and supported inputs with a blank key field">

The example below shows two of three models enabled. The status at the top is still “Not ready”. The count tells you which models are selected. Check sign-in, connectivity and provider access separately. Unchecking a model keeps its stored configuration.

![Example provider with image and text models checked and a third model turned off](./images/providers.png)

For other agents such as Codex, Claude Code or OpenCode, follow the setup instructions in that agent’s row on the execution host. An agent may require its own tools or account.

## Ask for a small change

Choose **Agent**, start a new chat and pick a model below the input. Try a short question without sensitive material first. To review artwork, attach a [visual annotation](./Assets.en.md#annotate-a-playtest-issue).

> Show “Tap to collect” only while a harvested basket is on the ground. Hide the hint immediately after pickup. Keep the sale price and shop controls unchanged. List the files you changed and explain how to test them.

Check the scope before allowing file edits. Review the resulting diff. In Pixel Farm, make sure the hint disappears when you pick up the basket and the first sale still earns 16 coins.

While a task is running, use a follow-up to steer the current turn if the agent supports this. Queue a separate request if it should run after the turn finishes. You can adjust the default under **Agent chats**.

### Start from an empty folder

Choose **New project** and select an empty directory. Pick an agent with permission to work on project files. Include the goal, controls, finish condition and expected output in your request.

> Make a small game called Catch the Rain. Slide a pot to catch raindrops. Each drop makes a seedling grow. End the round after 30 seconds and show the score and a restart button. Support arrow keys and touch dragging. Use local drawing only. Create a single index.html file that I can open directly.

Review any requested permissions. When the file appears in the asset library, open it and test it with the keyboard, then on a narrow touch screen. Restart the round and check that the score, timer and plant all reset.

## Tagging and semantic search

Under **Service models**, choose **Asset Tagging** for a vision service that describes assets. Start with one image you are allowed to share. Check the output before using it on a larger batch.

For **Semantic Search**, enter a compatible embedding endpoint and model ID. Configure an audio embedding service if needed. Test and save the connection, then try AI mode in the asset library. Search for “a wooden basket full of carrots”. Results depend on the model and the current asset index.

![Semantic search configuration with inputs for the endpoint, model ID and audio service](./images/services.png)

## Work from a reference

Right-click empty space in the asset library and choose **New whiteboard**. A `.canvas` file belongs to the project. Double-click on the board to add a note. Right-click the empty board and choose **Add media or other files**. Select [the basket](./Assets.en.md#crop-one-icon) you cropped, or drag the image onto the board.

Select the image, then **Generate from reference → Generate 3D model**. The arrow shows which image feeds the new card. Check the thumbnail before sending anything.

![The reference image is connected to a 3D card that has no available model yet](./images/whiteboard-setup.png)

If no model is available, use **Configure models**. You can leave the reference on the board and return after setup.

### Revise a line with the Agent

Select the basket on your board. In the Agent pane, ask “Write a one-line pickup hint for this item.” Check the reference in the message box before you send. The hint appears beside the basket with a line connecting the two.

Click empty space on the board to clear the selection. In the same chat, say “Make it shorter.” The next line appears beside the first, so you can compare them. Say “Chat only” to keep a reply in the conversation.

Without a selection, new work goes to the active board. Switch to the library before starting a different task to leave that board alone. Switching tabs after sending a request keeps its original destination.

## Configure asset generation

In **Asset generation models**, expand the type of asset first, then the service you use. Confirm the API endpoint, key and model ID. If the provider supports listing models, select one from the list. Enable the service, save its configuration and choose a default if needed.

<img src="./images/generation-settings.png" width="660" alt="3D provider settings showing the endpoint, key field and model selection">

Return to the board and refresh the list. Check the model and image shown on the card. For a model that accepts text alongside images, describe the details you want preserved. In image-only modes, including Tripo image-to-3D, the reference carries the visual instructions.

![An example generation card with a basket image and a request for a low-poly crate with a flat base](./images/board-3d-en.png)

This example stops before submission. Only click **Generate** after reviewing the inputs and cost. Follow the status on the same card. When the job finishes, open the result and inspect the file.

### Inputs by task

Open **Generate assets** in the whiteboard toolbar. Choices vary with the configured services.

| Task | What to prepare |
| --- | --- |
| Text | A writing brief or reference notes, with a SparkCrate text model |
| Image | A description and optional references. Say whether you want an edit or a new composition |
| Video | Subject, movement, duration and aspect ratio. First and last frame mode takes up to two images |
| 3D model | The image or text accepted by the provider, with one clear subject |
| 3D animation | A single GLB model and at least one action |
| Voiceover | The exact lines to speak, without stage directions |
| Sound effects | Source, duration, attack and decay |
| Music | Mood, rhythm, instruments and intended use |
| Transcription | One audio file. Select a language or use automatic detection |

## Start with an asset template

Open **Asset templates** in the board toolbar. Under **2D**, choose **Props**, select a pixel density and keep the **UI icons** preset. Check the 3 × 3 layout before adding it.

![Eight 2D asset template groups including characters, animation, maps, props and effects](./images/asset-templates-en.png)

The preset places references and generation cards on the board. Edit the prompt and review the model before submitting. Adding a preset does not place a generation order.

## Recover a generation job

| What happened | What to do |
| --- | --- |
| No models are available | Check the execution host, type and provider. Refresh the model list. |
| The selected model is unavailable | Check whether it has been disabled. Choose a model that supports your references. |
| Status polling stopped | Use **Re-Query** to resume checking the original job. |
| A result is ready to download | Use **Retry download** to retrieve it. |
| The result address is invalid | Check the original job and link expiration at the provider. If possible, download the result there and import it. Keep signed URLs private. |
| A result has not been saved | Check the project folder, available space and write permissions, then choose **Retry save**. |
| Generation failed | Review the error, input format, account permissions and quota before trying again. |

Stopping a wait in the app may leave the provider’s job running. Returning to edit mode and choosing **Generate** again submits a new job. Confirm the previous job’s status first.

---

[← Assets and animation](./Assets.en.md) · [Projects and updates →](./Workspace.en.md)
