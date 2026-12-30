# Session groups

English | [中文](README.md)

Create **named session groups inside each workspace** so a long sidebar list can be organized by purpose. Grouping is a view over existing sessions: it does not move project folders, rewrite session logs, or change workspace membership on the Host.

![Session groups sidebar preview with a test project, a collapsed group, and the new-session entry](docs/screenshot-1.png)

## Using it

1. With the plugin enabled, the sidebar header reads "Session groups". Each workspace row has **New session** and **New group** icon buttons. Choose the folder-plus icon to create a group. The list stays uncluttered by default, with no inline instructional copy.
2. Choose **New group**, type a name, and press Enter. Esc cancels. Empty or duplicate names (within one workspace) stay in the editor with an inline explanation.
3. Move a session:
   - Hover its row and click the tag button at the end of the row, then choose a group.
   - Choose **New group and move here** at the bottom of that chooser to create and assign in one step.
   - Choose **Remove from group (Ungrouped)** to clear its assignment.
   - You can also drag a session row onto a group header or group area. Dropping it on the Ungrouped area or a workspace header clears the assignment.
4. Click a group row to collapse or expand it. Its pencil and trash buttons rename or delete it. Delete asks for an in-place confirmation; its sessions return to Ungrouped and are never deleted.
5. Click a workspace row to fold the workspace. Its chat-plus button creates a session in that workspace.

Assignments and group definitions persist automatically. A grouped session appears under its group; an unassigned one appears under **Ungrouped**. Inside a group, the current New Session and pinned sessions come first, followed by most recently updated sessions.

## Other sidebar controls

- **Forking opens the new branch.** A successful fork from the session context menu or shortcut now opens the newly created branch, matching the fork action at the bottom of the transcript. If the source has no completed turn yet, the sidebar reports why instead of giving no feedback; migration-required sessions keep the native notice.
- **Workspace right-click deletion.** Right-click a real workspace header (its title or either action-button area) and choose **Delete workspace…**. A confirmation appears in place. Confirming removes only that workspace registration from the list; the folder and session logs stay, and its sessions return to Ungrouped. Cancel or Esc dismisses the confirmation, and a failure shows its reason.
- **Switching sessions keeps the right-sidebar overlay.** A session switch mounts a fresh transcript view. The plugin waits for the new transcript geometry before deciding, so a pending mount never causes a premature fallback. Even when a previous session had fallen back to the shipped push, the next rightbar presentation briefly reflows and verifies the full-width column: it stays overlay when there is enough room and returns to push only when necessary. Repeated session switching therefore does not turn the overlay into a compressed layout.
- **A finished task opens its folded group.** When a previously running session ends (successfully or with an error) and its group is folded, that group opens automatically. If its workspace or the Ungrouped bucket is also folded, those open too, so the completion indicator is visible immediately. Pauses waiting for approval or an answer do not trigger it; other groups and archived sessions stay as they were. The opened state is saved as the new sidebar view state.
- **Left-aligned conversation and composer.** An active conversation no longer centers its narrower transcript column in a wide window: the transcript and the input card sit against the left gutter. This uses the shipped conversation width axis's end reserve, set 25px below its maximum so the transcript and input card each gain about 25px of extra space beside the sidebar; both move together with the bottom status row and scroll range. In this layout the left resize strip collapses, while the right-hand width handle still resizes the column; the turn rail hides when its left band is too narrow. The New Session hero stays centered, and disabling the plugin restores the shipped centered layout.
- **The right sidebar uses the free space on the right first.** A normal right sidebar opens as an overlay in the space left unused by the anchored conversation when at least a 16px gap remains between the panel and the transcript's right edge. The transcript and composer keep their width and position instead of being pushed. If the gap is insufficient, the sidebar is fullscreen, or the main view is not the conversation, the shipped push layout is used so content is never covered. Widening the sidebar or resizing the window past that limit falls back to the native push; disabling the plugin restores the original behavior.
- **The native session menu is preserved.** Right-click a session row, press `Shift+F10`, or choose the `…` button at its end to open DSH's shared context menu. Actions registered on the session target by the shipped UI and by other plugins appear and run as usual, including rename, pin/unpin, read/unread state, fork, copy session ID, archive/unarchive, and third-party additions. The host renders the popup outside the list; grouping contributes only the captured session target and trigger button.
- **Workspace drag ordering is preserved.** Press and drag a workspace header. Dropping on the upper half of another workspace inserts before it; dropping on the lower half inserts after it. An insertion line previews the position, and release commits through the Host's workspace ordering API so the new order survives restart. Drops on the dragged workspace itself or at its current position do nothing; the local **Other sessions** bucket is not reorderable.
- The magnifier in the header filters the sidebar by session title/display title, group name, or workspace name/path. A group-name match shows that group's sessions; a workspace-name match shows that workspace's sessions. Esc or the close button leaves search.
- The plus in the header opens the system directory picker, adds the chosen folder as a workspace, and follows the shipped behavior by opening a blank session there.
- A footer control toggles archived sessions. Archived rows are dimmed and cannot be opened directly, but can be unarchived or reorganized first.

## Data and limits

- Group definitions, session assignments, workspace/group collapse state, and the archived-visibility preference live in browser localStorage under `dsh.sessionGroups.v1`. Like the shipped sidebar's own view preferences, this is local view state: it does not sync across devices, is lost when site data is cleared, and is never written into a session log.
- Other windows on the same browser origin follow changes through the `storage` event; clearing or removing the saved records in one window resets the others to blank groups too. Simultaneous edits in multiple windows use last-write-wins over the complete snapshot. If local storage is unavailable or corrupt, the sidebar explains this and keeps the in-memory change for the current window.
- Archived membership and pinned marks come from the Host. If a grouped session is archived while archives are hidden, its assignment remains and it returns to the same group when archived rows are shown.
- Sessions outside every workspace appear under **Other sessions** and can be opened or unarchived, but cannot be assigned to a workspace group.
- While enabled, this plugin shadows the whole sidebar Workspace browser. It provides grouping, name search, new session, add workspace, workspace drag ordering, folding, archived visibility, and unarchive, and session rows keep the native shared context menu and `…` trigger. It still does not provide the shipped browser's conversation-content search, workspace-row context menus, workspace rename/delete/tree, per-session manual or drag ordering (groups still sort the current New Session, then pinned rows, then most recently updated), or the shipped hover shortcut buttons for archive/pin (those session actions remain available through the restored native menu). DSH's native cleanup action is archive; if your delete-session entry comes from another plugin, it returns with the other session-target contributions. **Disable or remove the plugin to restore the shipped browser.** Grouping records stay in local storage.
- No model tools, prompts, remote methods, configuration fields, credentials, or extra network requests are added.

## Install

Install from GitHub by entering `https://github.com/linsijia1002/dsh-groups-create` (a Git address) in DSH **Plugins → Add plugin**, or run `dsh plugin add https://github.com/linsijia1002/dsh-groups-create`. You can also download `dsh-groups-create-0.6.4.tgz` from this repository's Releases, or choose this repository directory as a local bundle in **Plugins → Add plugin**.

Source repository: <https://github.com/linsijia1002/dsh-groups-create>. The manifest declares `^0.3.0-rc.4` for DSH `0.3.0-rc.4`. The Host side is a no-op `apply()`, and the browser side is one plain module with no build step, build-script dependency, or extra npm dependency. Run `npm test` (or `node --test tests/client.test.cjs`) for the test suite.
