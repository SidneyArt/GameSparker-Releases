# Projects and updates

**English** · [简体中文](./Workspace.md) · [Official website](https://sidneyart.github.io/GameSparker-Releases/)

[First project](./English.md) · [Assets and animation](./Assets.en.md) · [Agents and generation](./Models.en.md) · [Product overview](https://github.com/SidneyArt/GameSparker-Releases)

A playtest can lead to changes in several files. Keep a record of the behavior you tested, review the changes and save a version you can return to.

## Make a Git commit

If you already have a Git repository, open its folder. For a new project, choose Git during setup or use **Initialize Git repository** in **Version control**. The workspace host needs Git and a configured commit identity.

1. Open `游戏设计.md` in the Pixel Farm project. Add a note about the first sale and save the document.
2. Press `Ctrl+Shift+G`. Open the changes list and check which files belong to this task.
3. Click **+** beside the design document to stage it. Expand the file to review the diff. If you staged an unrelated item, unstage it to keep its edits out of this commit.
4. Write a message such as “Record the first harvest playtest”. Confirm the file count and submit. Verify the new entry in **Commit history**.

![A staged change in the Pixel Farm design notes records the first harvest and sale](./images/version-control.png)

A Git commit is saved in the repository on the workspace host. To share it with your team, verify the remote and push separately. Before committing, check for credentials, local settings, unrelated files and assets you cannot share.

## Use an SVN working copy

For a new checkout, choose **New project** and select SVN. Enter the repository URL and use an empty directory. For an existing working copy, select its root and verify the matching URL. If the project is already open, use **Connect SVN** in version control.

The host needs a working SVN client and the appropriate access. Update and resolve conflicts according to your team’s workflow, select the files to include and write a message. An SVN commit goes to the connected repository.

## Work on a remote host

Local projects can stay on **This device**. If you keep projects on another workstation, confirm access and SSH authentication before adding it.

1. Open **Settings → Hosts → Add host**. Give the host a recognizable name and enter its configured SSH address or alias.
2. Enter a workspace service password only if the workspace service requires one. SSH authentication is separate.
3. Choose **Connect and save** and test the connection.
4. When creating a project, select **Remote SSH host**, choose the connected machine and verify the parent folder and project root.

<img src="./images/remote.png" width="640" alt="An example SSH host form with a fictional destination and no password">

Changing the host selected in settings does not transfer local project files. If an agent works locally but disappears in a remote project, check which host is running the task and whether it has the necessary tools, authentication and network access.

## Adjust the workspace

Press `Ctrl+,`. App settings apply to the interface. The host configuration section applies to the selected host.

![English settings navigation with options for appearance, notifications, hosts and extensions](./images/preferences-en.png)

| Page | What you can change |
| --- | --- |
| Appearance | Select light, dark or system theme, language and font sizes |
| Notifications | Set alerts and check system notification permissions |
| Agent chats | Set how additional messages are handled while a task is running |
| Getting started | Revisit the introduction and agent setup |
| Skills | Select a `SKILL.md` file or a skill folder, review it and install it on the chosen host |
| Plugins | Review the plugins on this host and enable the ones you use |
| MCP servers | Connect external tools and check which resources they can access |

Only install extensions you trust. Review requests for project access or permission to run a command before allowing them.

## Update the Windows app

The client checks at startup and every two hours. Click the version number in the lower left and select **Check for updates** to check manually. The screenshot shows an example installed version. For the current release, use the [download page](https://github.com/SidneyArt/GameSparker-Releases/releases/latest).

<img src="./images/updates-en.png" width="460" alt="Software update dialog with a version number, release notes and Check for updates">

1. Check the release notes, version and installer size. Choose **Download in background**. You can cancel the transfer or retry after a failure.
2. The updater checks the signed manifest, file size, version and SHA-256. If verification fails, download again. Do not run a file that failed verification.
3. Choose **Update later** to keep the verified installer while you finish your work. Save documents, chat drafts, board edits and settings. Wait for pending file operations, then choose **Restart and update**.
4. After relaunch, check the version in the lower left. If an old installation cannot update, close the app completely and run the installer from the [latest public release](https://github.com/SidneyArt/GameSparker-Releases/releases/latest) once. Open the new installation and check that any existing shortcut points to it.

## Keyboard shortcuts

Click the pane you want to control first. A terminal, game or text input can handle the same keys differently.

| Keys | Action |
| --- | --- |
| `Ctrl+Shift+E` | Open the asset library |
| `Ctrl+I`, `Ctrl+K`, `F5` | Import, find and refresh assets |
| `Enter`, `Esc` | Open or leave a preview |
| `Ctrl+D`, `F2` | Duplicate or rename a selected file |
| `Ctrl+Shift+C` | Copy a project-relative path |
| `Ctrl+Tab`, `Ctrl+Shift+Tab` | Switch tabs in the active pane |
| `Ctrl+W` | Close the current tab |
| `Ctrl+Shift+G` | Open version control |
| `Ctrl+Enter` | Commit staged or checked files after review |
| `Ctrl+,`, `F1` | Open settings or help |

## Troubleshooting

<details>
<summary>Why is the project creation button disabled?</summary>

Check the name and project location. Use the directory picker to choose a writable parent folder. Avoid a name that already exists there. For a remote host, test its connection first.

</details>

<details>
<summary>Where is the game preview?</summary>

Open `index.html` in the project root. Keep relative asset paths intact. If a project requires a development server or a specific engine, start it according to the project instructions. Open the preview URL in a browser tab and check the developer tools for missing resources.

</details>

<details>
<summary>Why can I chat but not generate assets?</summary>

The chat and asset generation settings are separate. Confirm the selected host and configure the service for the task you need. See [Agents and generation](./Models.en.md#configure-asset-generation).

</details>

<details>
<summary>The provider finished but I cannot find the result. What now?</summary>

Check the card’s status. Prefer querying, downloading or saving an existing result before submitting another paid request. See [Recover a generation job](./Models.en.md#recover-a-generation-job).

</details>

<details>
<summary>How can I describe a problem so someone can reproduce it?</summary>

Record the app version, template or file type, steps, expected result and what happened. Reproduce the problem with a sample project when possible. Remove credentials, private paths, host information, temporary links, QR codes and unreleased material from screenshots.

</details>

---

[← Agents and generation](./Models.en.md) · [Back to the first project](./English.md) · [Release history](https://github.com/SidneyArt/GameSparker-Releases/releases)
