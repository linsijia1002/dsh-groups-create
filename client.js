window.__ModuleLoader__.load({
  id: 'dsh-groups-create',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef } = React;
    const NS = 'sessionGroups';
    const STORAGE_KEY = 'dsh.sessionGroups.v1';
    const MAX_NAME = 40;
    const STRAY_KEY = '__dsg_stray__';
    const UNGROUPED_KEY = '__dsg_ungrouped__';
    const DRAG_TYPE = 'application/x-dsh-session-group';
    const WORKSPACE_DRAG_TYPE = 'application/x-dsh-workspace-order';

    const zh = {
      'title': '会话分组',
      'loading': '正在加载会话…',
      'close': '关闭',
      'cancel': '取消',
      'create': '创建',
      'save': '保存',
      'delete': '删除',
      'search.sessions': '搜索会话',
      'search.placeholder': '搜索会话或分组名称',
      'search.close': '关闭搜索',
      'search.noResults': '没有匹配的会话',
      'storage.readError': '无法读取已保存的分组，已暂时使用空白分组。进行修改后会重新保存。',
      'storage.writeError': '无法保存分组：浏览器本地存储不可用或空间不足。本次更改仅在当前窗口生效。',
      'workspace.add': '添加工作区',
      'workspace.adding': '正在选择文件夹…',
      'workspace.added': '已添加工作区“{name}”',
      'workspace.addError': '添加工作区失败：{message}',
      'workspace.reorderError': '调整工作区顺序失败：{message}',
      'workspace.menuDelete': '删除工作区…',
      'workspace.deleteConfirm': '将把“{name}”从工作区列表中移除。文件夹与会话记录会保留，其会话将显示在“未分组”下。',
      'workspace.deleting': '正在删除工作区…',
      'workspace.deleted': '已从工作区列表移除“{name}”',
      'workspace.deleteError': '删除工作区失败：{message}',
      'fork.unavailable': '这个会话还没有已完成的轮次，暂时无法分叉。请先完成一轮对话再试。',
      'fork.failed': '分叉会话失败：{message}',
      'workspace.defaultName': '默认工作区',
      'workspace.unknown': '未命名工作区',
      'workspace.newSession': '新建会话',
      'workspace.newSessionAria': '在“{name}”中新建会话',
      'workspace.other': '其他会话',
      'workspace.none': '暂无工作区，点击右上角的添加按钮选择文件夹。',
      'workspace.noSessions': '暂无会话',
      'group.new': '新建分组',
      'group.rename': '重命名分组',
      'group.delete': '删除分组',
      'group.ungrouped': '未分组',
      'group.namePlaceholder': '分组名称',
      'group.emptyName': '请输入分组名称',
      'group.duplicate': '这个工作区里已经有同名分组了',
      'group.deleteConfirm': '删除分组“{name}”？其中的会话会移到“未分组”。',
      'session.new': '新会话',
      'session.untitled': '未命名',
      'session.assign': '移动到分组',
      'session.assignAria': '移动“{title}”到分组',
      'session.actionsAria': '会话“{title}”的操作',
      'session.chooseGroup': '选择分组',
      'session.removeGroup': '移出分组（未分组）',
      'session.createAndAssign': '新建分组并移入',
      'session.newGroupPlaceholder': '新分组名称',
      'session.unarchive': '取消归档',
      'session.unarchived': '已取消归档，现在可以打开这个会话。',
      'session.archived': '已归档',
      'session.archivedNotOpenable': '已归档的会话暂时不能打开，请先取消归档。',
      'session.actionFailed': '操作失败：{message}',
      'row.pinned': '已置顶',
      'status.running': '进行中',
      'status.waitingApproval': '等待审批',
      'status.planReview': '计划待审',
      'status.waitingAnswer': '等待回答',
      'status.unread': '未读',
      'status.failed': '运行出错',
      'archive.show': '显示已归档会话（{n}）',
      'archive.hide': '隐藏已归档会话',
      'time.now': '刚刚',
      'time.minutes': '{n}分钟',
      'time.hours': '{n}小时',
      'time.days': '{n}天',
      'time.months': '{n}个月',
      'time.years': '{n}年',
    };

    const en = {
      'title': 'Session groups',
      'loading': 'Loading sessions…',
      'close': 'Close',
      'cancel': 'Cancel',
      'create': 'Create',
      'save': 'Save',
      'delete': 'Delete',
      'search.sessions': 'Search sessions',
      'search.placeholder': 'Search sessions or groups',
      'search.close': 'Close search',
      'search.noResults': 'No matching sessions',
      'storage.readError': 'Saved groups could not be read. Blank groups are shown for now and will be saved after your next change.',
      'storage.writeError': 'Groups could not be saved: browser storage is unavailable or full. This change only lasts in this window.',
      'workspace.add': 'Add workspace',
      'workspace.adding': 'Choosing a folder…',
      'workspace.added': 'Workspace “{name}” added',
      'workspace.addError': 'Could not add workspace: {message}',
      'workspace.reorderError': 'Could not reorder workspaces: {message}',
      'workspace.menuDelete': 'Delete workspace…',
      'workspace.deleteConfirm': 'This removes “{name}” from the workspace list. The folder and session logs will be kept. Its sessions will appear under Ungrouped.',
      'workspace.deleting': 'Deleting workspace…',
      'workspace.deleted': 'Removed “{name}” from the workspace list',
      'workspace.deleteError': 'Could not delete workspace: {message}',
      'fork.unavailable': 'This session has no completed turn to fork yet. Finish a turn and try again.',
      'fork.failed': 'Could not fork the session: {message}',
      'workspace.defaultName': 'Default workspace',
      'workspace.unknown': 'Untitled workspace',
      'workspace.newSession': 'New session',
      'workspace.newSessionAria': 'New session in “{name}”',
      'workspace.other': 'Other sessions',
      'workspace.none': 'No workspaces yet. Use the add button in the top-right corner to choose a folder.',
      'workspace.noSessions': 'No sessions yet',
      'group.new': 'New group',
      'group.rename': 'Rename group',
      'group.delete': 'Delete group',
      'group.ungrouped': 'Ungrouped',
      'group.namePlaceholder': 'Group name',
      'group.emptyName': 'Enter a group name',
      'group.duplicate': 'This workspace already has a group with that name',
      'group.deleteConfirm': 'Delete “{name}”? Its sessions will move to Ungrouped.',
      'session.new': 'New session',
      'session.untitled': 'Untitled',
      'session.assign': 'Move to group',
      'session.assignAria': 'Move “{title}” to a group',
      'session.actionsAria': 'Session actions for {title}',
      'session.chooseGroup': 'Choose a group',
      'session.removeGroup': 'Remove from group (Ungrouped)',
      'session.createAndAssign': 'New group and move here',
      'session.newGroupPlaceholder': 'New group name',
      'session.unarchive': 'Unarchive',
      'session.unarchived': 'Session restored. You can open it now.',
      'session.archived': 'Archived',
      'session.archivedNotOpenable': 'Archived sessions cannot be opened. Unarchive it first.',
      'session.actionFailed': 'Action failed: {message}',
      'row.pinned': 'Pinned',
      'status.running': 'Running',
      'status.waitingApproval': 'Waiting for approval',
      'status.planReview': 'Plan awaiting review',
      'status.waitingAnswer': 'Waiting for an answer',
      'status.unread': 'Unread',
      'status.failed': 'Run failed',
      'archive.show': 'Show archived sessions ({n})',
      'archive.hide': 'Hide archived sessions',
      'time.now': 'now',
      'time.minutes': '{n}min',
      'time.hours': '{n}h',
      'time.days': '{n}d',
      'time.months': '{n}mo',
      'time.years': '{n}y',
    };

    // ---------------------------------------------------------------------
    // Grouping data. This is a browser-local view preference, just like the
    // shipped workspace browser's expansion/order store: no session log or
    // workspace membership is changed.
    // ---------------------------------------------------------------------

    function emptyData() {
      return {
        version: 1,
        groupsByWorkspace: {},
        assignments: {},
        collapsedWorkspaces: {},
        collapsedUngrouped: {},
        showArchived: false,
      };
    }

    function isRecord(value) {
      return value !== null && typeof value === 'object' && !Array.isArray(value);
    }

    function cleanGroupName(value) {
      if (typeof value !== 'string') return '';
      return value.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME);
    }

    function makeGroupId() {
      let id;
      do {
        id = 'g_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
      } while (id.length < 5);
      return id;
    }

    function normalizeData(raw) {
      const next = emptyData();
      if (!isRecord(raw) || raw.version !== 1) return next;
      const seenGroupIds = new Set();
      if (isRecord(raw.groupsByWorkspace)) {
        for (const [workspaceId, list] of Object.entries(raw.groupsByWorkspace)) {
          if (!Array.isArray(list)) continue;
          const seenNames = new Set();
          const groups = [];
          for (const candidate of list) {
            if (!isRecord(candidate) || typeof candidate.id !== 'string' || candidate.id === '') continue;
            if (seenGroupIds.has(candidate.id)) continue;
            const name = cleanGroupName(candidate.name);
            if (name === '') continue;
            const folded = name.toLocaleLowerCase();
            if (seenNames.has(folded)) continue;
            seenGroupIds.add(candidate.id);
            seenNames.add(folded);
            groups.push({ id: candidate.id, name, collapsed: candidate.collapsed === true });
          }
          if (groups.length > 0) next.groupsByWorkspace[workspaceId] = groups;
        }
      }
      if (isRecord(raw.assignments)) {
        for (const [sessionId, groupId] of Object.entries(raw.assignments)) {
          if (typeof groupId === 'string' && seenGroupIds.has(groupId)) next.assignments[sessionId] = groupId;
        }
      }
      if (isRecord(raw.collapsedWorkspaces)) {
        for (const [workspaceId, collapsed] of Object.entries(raw.collapsedWorkspaces)) {
          if (collapsed === true) next.collapsedWorkspaces[workspaceId] = true;
        }
      }
      if (isRecord(raw.collapsedUngrouped)) {
        for (const [workspaceId, collapsed] of Object.entries(raw.collapsedUngrouped)) {
          if (collapsed === true) next.collapsedUngrouped[workspaceId] = true;
        }
      }
      next.showArchived = raw.showArchived === true;
      return next;
    }

    function getGroups(data, workspaceId) {
      return data.groupsByWorkspace[workspaceId] || [];
    }

    function addGroup(data, workspaceId, rawName, forcedId) {
      const name = cleanGroupName(rawName);
      if (name === '') return { data, error: 'empty' };
      const groups = getGroups(data, workspaceId);
      const folded = name.toLocaleLowerCase();
      if (groups.some(group => group.name.toLocaleLowerCase() === folded)) return { data, error: 'duplicate' };
      let id = typeof forcedId === 'string' && forcedId !== '' ? forcedId : makeGroupId();
      const allIds = new Set(Object.values(data.groupsByWorkspace).flat().map(group => group.id));
      if (typeof forcedId !== 'string') {
        while (allIds.has(id) || data.assignments[id]) id = makeGroupId();
      } else if (allIds.has(id)) {
        return { data, error: 'duplicateId' };
      }
      return {
        data: {
          ...data,
          groupsByWorkspace: {
            ...data.groupsByWorkspace,
            [workspaceId]: [...groups, { id, name, collapsed: false }],
          },
        },
        error: null,
        groupId: id,
      };
    }

    function renameGroup(data, workspaceId, groupId, rawName) {
      const name = cleanGroupName(rawName);
      if (name === '') return { data, error: 'empty' };
      const groups = getGroups(data, workspaceId);
      const target = groups.find(group => group.id === groupId);
      if (target === undefined) return { data, error: 'missing' };
      const folded = name.toLocaleLowerCase();
      if (groups.some(group => group.id !== groupId && group.name.toLocaleLowerCase() === folded)) {
        return { data, error: 'duplicate' };
      }
      if (target.name === name) return { data, error: null };
      return {
        data: {
          ...data,
          groupsByWorkspace: {
            ...data.groupsByWorkspace,
            [workspaceId]: groups.map(group => group.id === groupId ? { ...group, name } : group),
          },
        },
        error: null,
      };
    }

    function removeGroup(data, workspaceId, groupId) {
      const groups = getGroups(data, workspaceId);
      if (!groups.some(group => group.id === groupId)) return data;
      const groupsByWorkspace = { ...data.groupsByWorkspace };
      const remaining = groups.filter(group => group.id !== groupId);
      if (remaining.length === 0) delete groupsByWorkspace[workspaceId];
      else groupsByWorkspace[workspaceId] = remaining;
      const assignments = {};
      for (const [sessionId, assignedGroupId] of Object.entries(data.assignments)) {
        if (assignedGroupId !== groupId) assignments[sessionId] = assignedGroupId;
      }
      const collapsedUngrouped = { ...data.collapsedUngrouped };
      return { ...data, groupsByWorkspace, assignments, collapsedUngrouped };
    }

    function assignSession(data, sessionId, groupId) {
      if (groupId === null || groupId === undefined) {
        if (!Object.prototype.hasOwnProperty.call(data.assignments, sessionId)) return data;
        const assignments = { ...data.assignments };
        delete assignments[sessionId];
        return { ...data, assignments };
      }
      if (!Object.values(data.groupsByWorkspace).some(groups => groups.some(group => group.id === groupId))) return data;
      if (data.assignments[sessionId] === groupId) return data;
      return { ...data, assignments: { ...data.assignments, [sessionId]: groupId } };
    }

    function toggleGroupCollapsed(data, workspaceId, groupId) {
      const groups = getGroups(data, workspaceId);
      if (!groups.some(group => group.id === groupId)) return data;
      return {
        ...data,
        groupsByWorkspace: {
          ...data.groupsByWorkspace,
          [workspaceId]: groups.map(group => group.id === groupId ? { ...group, collapsed: !group.collapsed } : group),
        },
      };
    }

    function setWorkspaceCollapsed(data, workspaceId, collapsed) {
      const current = data.collapsedWorkspaces[workspaceId] === true;
      if (current === collapsed) return data;
      const collapsedWorkspaces = { ...data.collapsedWorkspaces };
      if (collapsed) collapsedWorkspaces[workspaceId] = true;
      else delete collapsedWorkspaces[workspaceId];
      return { ...data, collapsedWorkspaces };
    }

    function setUngroupedCollapsed(data, workspaceId, collapsed) {
      const current = data.collapsedUngrouped[workspaceId] === true;
      if (current === collapsed) return data;
      const collapsedUngrouped = { ...data.collapsedUngrouped };
      if (collapsed) collapsedUngrouped[workspaceId] = true;
      else delete collapsedUngrouped[workspaceId];
      return { ...data, collapsedUngrouped };
    }

    function setShowArchived(data, show) {
      if (data.showArchived === show) return data;
      return { ...data, showArchived: show };
    }

    /** Snapshot of known running flags, used to spot true -> false completions. */
    function runningStates(statuses) {
      const next = new Map();
      if (!statuses || typeof statuses.entries !== 'function') return next;
      for (const [sessionId, status] of statuses) {
        if (status && status.running !== undefined) next.set(sessionId, status.running === true);
      }
      return next;
    }

    /**
     * Sessions that stopped running since the previous snapshot. A stop while
     * an approval/question is pending is a pause, not a completed task, so it
     * must not reveal the group early. The caller supplies the first snapshot
     * as `previous = null` to establish a baseline without revealing anything.
     */
    function completedSessionIds(previous, statuses, archivedSessionIds) {
      if (!previous || !statuses || typeof statuses.entries !== 'function') return [];
      const archived = new Set(archivedSessionIds || []);
      const completed = [];
      for (const [sessionId, status] of statuses) {
        if (!status || archived.has(sessionId)) continue;
        if (previous.get(sessionId) === true && status.running === false && !status.pendingInteraction) {
          completed.push(sessionId);
        }
      }
      return completed;
    }

    /**
     * Reveal only the buckets hidden because of a fold: the session's group
     * became uncollapsed and its workspace was opened. Ungrouped sessions
     * (and the synthetic stray list) are handled the same way. Other groups
     * and unrelated workspaces are untouched, and no new group is created.
     */
    function revealCompletedSessions(data, completedIds, workspaces, archivedSessionIds) {
      if (!Array.isArray(completedIds) || completedIds.length === 0) return data;
      const archived = new Set(archivedSessionIds || []);
      const items = Array.isArray(workspaces) ? workspaces : [];
      let next = data;
      for (const sessionId of new Set(completedIds)) {
        if (archived.has(sessionId)) continue;
        const workspace = items.find((item) => Array.isArray(item.sessionIds) && item.sessionIds.includes(sessionId));
        const workspaceId = workspace ? workspace.workspaceId : STRAY_KEY;
        const groups = getGroups(next, workspaceId);
        const assignedGroup = groups.find((group) => group.id === next.assignments[sessionId]);
        if (assignedGroup && assignedGroup.collapsed === true) {
          next = {
            ...next,
            groupsByWorkspace: {
              ...next.groupsByWorkspace,
              [workspaceId]: groups.map((group) => group.id === assignedGroup.id ? { ...group, collapsed: false } : group),
            },
          };
        } else if (!assignedGroup && workspaceId !== STRAY_KEY) {
          next = setUngroupedCollapsed(next, workspaceId, false);
        }
        next = setWorkspaceCollapsed(next, workspaceId, false);
      }
      return next;
    }

    // ---------------------------------------------------------------------
    // Pure session-list projection helpers.
    // ---------------------------------------------------------------------

    function findCurrentSessionId(list) {
      let session = Object.values(list.byId || {}).find(row => ((row.retainedBy && row.retainedBy.mainView) || 0) > 0);
      const seen = new Set();
      while (session && (session.origin === 'subagent' || session.origin === 'side')
        && session.parentId !== undefined && !seen.has(session.id)) {
        seen.add(session.id);
        const parent = list.byId[session.parentId];
        if (parent === undefined) break;
        session = parent;
      }
      return session ? session.id : undefined;
    }

    function isSessionVisible(summary, currentId, archived, showArchived) {
      if (summary === undefined) return false;
      if (summary.origin === 'subagent' || summary.origin === 'side') return false;
      if (summary.blank && summary.id !== currentId) return false;
      if (!showArchived && archived.has(summary.id)) return false;
      return true;
    }

    function sessionTitleMatches(summary, query) {
      if (query === '' || summary.blank) return false;
      const title = (summary.title || '').toLocaleLowerCase();
      const display = (summary.displayTitle || '').toLocaleLowerCase();
      return title.includes(query) || display.includes(query);
    }

    function compareSessions(a, b, currentId, pinRank) {
      const aBlank = a.blank && a.id === currentId;
      const bBlank = b.blank && b.id === currentId;
      if (aBlank !== bBlank) return aBlank ? -1 : 1;
      const aPin = pinRank.get(a.id);
      const bPin = pinRank.get(b.id);
      if (aPin !== undefined || bPin !== undefined) {
        if (aPin === undefined) return 1;
        if (bPin === undefined) return -1;
        if (aPin !== bPin) return aPin - bPin;
      }
      if (a.updatedAt !== b.updatedAt) return b.updatedAt - a.updatedAt;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    }

    function makePinRank(pinnedSessionIds, archived) {
      const active = pinnedSessionIds.filter(id => !archived.has(id));
      return new Map(active.map((id, index) => [id, index]));
    }

    function partitionGroupedSessions(options) {
      const {
        workspace, list, data, currentId, archivedSessionIds = [], pinnedSessionIds = [],
        showArchived = false, query = '', workspaceTitle = '',
      } = options;
      const needle = query.trim().toLocaleLowerCase();
      const archived = new Set(archivedSessionIds);
      const pinRank = makePinRank(pinnedSessionIds, archived);
      const wsText = (workspaceTitle + ' ' + (workspace.path || '')).toLocaleLowerCase();
      const wsMatches = needle !== '' && wsText.includes(needle);
      const groups = getGroups(data, workspace.workspaceId).map(group => ({
        id: group.id,
        name: group.name,
        collapsed: group.collapsed === true,
        nameMatches: needle !== '' && group.name.toLocaleLowerCase().includes(needle),
        sessions: [],
      }));
      const byId = new Map(groups.map(group => [group.id, group]));
      const ungrouped = [];
      let total = 0;
      for (const id of workspace.sessionIds) {
        const summary = list.byId[id];
        if (!isSessionVisible(summary, currentId, archived, showArchived)) continue;
        const assignedGroup = byId.get(data.assignments[id]);
        if (needle !== '' && !wsMatches && !sessionTitleMatches(summary, needle)
          && !(assignedGroup && assignedGroup.nameMatches)) continue;
        total += 1;
        if (assignedGroup) assignedGroup.sessions.push(summary);
        else ungrouped.push(summary);
      }
      for (const group of groups) group.sessions.sort((a, b) => compareSessions(a, b, currentId, pinRank));
      ungrouped.sort((a, b) => compareSessions(a, b, currentId, pinRank));
      return { groups, ungrouped, total };
    }

    function computeStraySessions(options) {
      const {
        workspaces, list, currentId, archivedSessionIds = [], pinnedSessionIds = [],
        showArchived = false, query = '',
      } = options;
      const needle = query.trim().toLocaleLowerCase();
      const archived = new Set(archivedSessionIds);
      const pinRank = makePinRank(pinnedSessionIds, archived);
      const accounted = new Set();
      for (const workspace of workspaces) {
        for (const id of workspace.sessionIds) accounted.add(id);
      }
      const stray = [];
      for (const id of list.ids || []) {
        if (accounted.has(id)) continue;
        const summary = list.byId[id];
        if (!isSessionVisible(summary, currentId, archived, showArchived)) continue;
        if (needle !== '' && !sessionTitleMatches(summary, needle)) continue;
        stray.push(summary);
      }
      stray.sort((a, b) => compareSessions(a, b, currentId, pinRank));
      return stray;
    }

    /**
     * Resolve where a dropped workspace should be inserted in Host order.
     * `null` means the drop would leave the order unchanged; an object with an
     * undefined `anchor` means append to the end.
     */
    function workspaceReorderAnchor(workspaceIds, draggedId, targetId, half) {
      if (half !== 'before' && half !== 'after') return null;
      const sourceIndex = workspaceIds.indexOf(draggedId);
      const targetIndex = workspaceIds.indexOf(targetId);
      if (sourceIndex === -1 || targetIndex === -1 || draggedId === targetId) return null;
      const anchor = half === 'before' ? targetId : workspaceIds[targetIndex + 1];
      if (anchor === draggedId) return null;
      const anchorIndex = anchor === undefined ? workspaceIds.length : workspaceIds.indexOf(anchor);
      if (anchorIndex === sourceIndex || anchorIndex === sourceIndex + 1) return null;
      return { anchor };
    }

    /**
     * Whether a normal right sidebar can open over the unused right-hand side
     * of the left-aligned conversation without covering its transcript.
     */
    function rightbarOverlayFits(frameRight, panelWidth, columnRight) {
      return frameRight - panelWidth - columnRight >= 16;
    }

    function relativeLabel(updatedAt, now, t) {
      const elapsed = Math.max(0, now - updatedAt);
      const minutes = Math.floor(elapsed / 60000);
      if (minutes < 1) return t('time.now');
      if (minutes < 60) return t('time.minutes', { n: minutes });
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return t('time.hours', { n: hours });
      const days = Math.floor(hours / 24);
      if (days < 30) return t('time.days', { n: days });
      const months = Math.floor(days / 30);
      if (months < 12) return t('time.months', { n: months });
      return t('time.years', { n: Math.max(1, Math.floor(months / 12)) });
    }

    function displayWorkspaceTitle(workspace, t) {
      const raw = workspace && typeof workspace.title === 'string' ? workspace.title : '';
      if (raw === '' || raw === 'default-workspace') return raw === 'default-workspace' ? t('workspace.defaultName') : t('workspace.unknown');
      return raw;
    }

    function errorMessage(error) {
      if (error instanceof Error && error.message) return error.message;
      return String(error);
    }

    /** A visible reason for silent sidebar fork failures; null leaves native migration warnings alone. */
    function forkErrorNotice(error, t) {
      const code = error && error.name === 'SessionForkError' && error.rpcError && error.rpcError.code;
      if (code === 'session/migration-required') return null;
      if (code === 'session/fork-unavailable') return { tone: 'error', text: t('fork.unavailable') };
      return { tone: 'error', text: t('fork.failed', { message: errorMessage(error) }) };
    }

    function groupErrorText(code, t) {
      if (code === 'empty') return t('group.emptyName');
      if (code === 'duplicate') return t('group.duplicate');
      return code || '';
    }

    const CSS = `
/* Keep the main conversation anchored to the start edge instead of centering
   a narrower column in the middle of a wide window. Reserving 25px less than
   the shipped width axis's maximum leaves that much extra breathing room by
   the sidebar for both the transcript and composer card. The transcript,
   composer, status row and scroll range move together. The left resize strip
   collapses because it only fits a centered gutter; the right handle keeps
   resizing the column from the anchored start edge, and the turn rail hides
   when its left band is too narrow. */
[data-conversation-content][data-conversation-variant="main"][data-content-phase="active"] {
  --dsh-chat-end-reserve: calc(var(--dsh-chat-end-reserve-max) - 25px) !important;
}
.dsg-root {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
}
.dsg-root:not(.dsg-rail-root) { flex: none; max-height: 100cqh; }
.dsg-root, .dsg-root * { box-sizing: border-box; }
.dsg-root button, .dsg-root input { font-family: inherit; }
.dsg-root button { -webkit-tap-highlight-color: transparent; }
.dsg-root :is(button, input):focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}
.dsg-header {
  flex: none;
  height: 36px;
  display: flex;
  align-items: center;
  gap: 2px;
  padding-left: var(--dsh-sidebar-row-padding, 8px);
  padding-right: 1px;
  overflow: hidden;
  color: var(--dsw-alias-label-tertiary);
}
.dsg-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
}
.dsg-icon-button {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.dsg-icon-button:hover {
  background-color: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-primary);
}
.dsg-icon-button:disabled { opacity: 0.45; cursor: default; }
.dsg-search {
  flex: 1;
  min-width: 0;
  height: 32px;
  display: flex;
  align-items: center;
  padding: 0 2px 0 7px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md, 8px);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-tertiary);
}
.dsg-search:focus-within {
  border-color: var(--dsw-alias-brand-primary);
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}
.dsg-search > svg { flex: none; }
.dsg-search-input {
  flex: 1;
  width: 0;
  min-width: 0;
  height: 28px;
  margin: 0;
  padding: 0 5px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 18px;
}
.dsg-root .dsg-search-input:focus-visible { outline: none; }
.dsg-search-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.dsg-search .dsg-icon-button { width: 24px; height: 24px; }
.dsg-banner {
  flex: none;
  display: flex;
  align-items: flex-start;
  gap: 5px;
  margin: 0 8px 6px;
  padding: 7px 8px;
  border-radius: var(--dsw-radius-sm, 6px);
  background-color: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 17px;
}
.dsg-banner.is-error { color: var(--dsw-alias-state-error-primary); }
.dsg-banner.is-success { color: var(--dsw-alias-state-success-primary); }
.dsg-banner-text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.dsg-banner-dismiss {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  margin: -1px -2px 0 0;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.dsg-list-area {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.dsg-root:not(.dsg-rail-root) .dsg-list-area {
  display: block;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 0 4px 8px 0;
  scrollbar-gutter: stable;
}
.dsg-list { display: flex; flex-direction: column; min-width: 0; padding-bottom: 4px; }
.dsg-loading, .dsg-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 24px 12px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 18px;
  text-align: center;
}
.dsg-workspace-section { position: relative; display: flex; flex-direction: column; min-width: 0; }
.dsg-workspace-section + .dsg-workspace-section { margin-top: 4px; }
.dsg-workspace-section.is-workspace-dragging > .dsg-workspace { opacity: 0.55; }
.dsg-workspace-section.is-workspace-drop-before::before,
.dsg-workspace-section.is-workspace-drop-after::after {
  content: '';
  position: absolute;
  z-index: 2;
  left: 4px;
  right: 4px;
  height: 2px;
  border-radius: 2px;
  background-color: var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary));
  pointer-events: none;
}
.dsg-workspace-section.is-workspace-drop-before::before { top: 0; }
.dsg-workspace-section.is-workspace-drop-after::after { bottom: -4px; }
.dsg-workspace {
  display: flex;
  align-items: center;
  height: 32px;
  min-width: 0;
  padding-left: var(--dsh-sidebar-row-padding, 8px);
  padding-right: 2px;
  border-radius: var(--dsw-radius-md, 8px);
  color: var(--dsw-alias-label-primary);
}
.dsg-workspace:hover { background-color: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2)); }
.dsg-workspace.is-drop-target {
  background-color: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
  box-shadow: inset 0 0 0 1px var(--dsw-alias-brand-primary);
}
.dsg-workspace-toggle {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  -webkit-user-select: none;
  user-select: none;
}
.dsg-workspace-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 20px;
  color: var(--dsw-alias-label-tertiary);
}
.dsg-workspace-icon.is-active { color: var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary)); }
.dsg-workspace-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  line-height: 20px;
}
.dsg-workspace-count {
  flex: none;
  margin-left: 1px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
}
.dsg-workspace .dsg-icon-button { width: 24px; height: 24px; }
.dsg-workspace-actions { flex: none; display: flex; align-items: center; }
.dsg-workspace-empty {
  margin: 0 8px 5px 38px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
}
.dsg-group {
  display: flex;
  flex-direction: column;
  min-width: 0;
  margin-top: 1px;
  border-radius: var(--dsw-radius-sm, 6px);
}
.dsg-group.is-drop-target {
  background-color: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
  box-shadow: inset 0 0 0 1px var(--dsw-alias-brand-primary);
}
.dsg-group-header {
  display: flex;
  align-items: center;
  height: 28px;
  min-width: 0;
  padding-left: calc(var(--dsh-sidebar-row-padding, 8px) + 12px);
  padding-right: 2px;
  border-radius: inherit;
  color: var(--dsw-alias-label-secondary);
}
.dsg-group-header:hover { color: var(--dsw-alias-label-primary); }
.dsg-group-toggle {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  -webkit-user-select: none;
  user-select: none;
}
.dsg-chevron {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 16px;
  color: var(--dsw-alias-label-tertiary);
  transition: transform 150ms var(--ds-ease-in-out, ease);
}
.dsg-chevron.is-open { transform: rotate(90deg); }
.dsg-group-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
}
.dsg-group.is-ungrouped .dsg-group-name { color: var(--dsw-alias-label-tertiary); }
.dsg-group-count {
  flex: none;
  margin-left: 1px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
}
.dsg-group-actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 0;
  opacity: 0;
  transition: opacity 120ms ease;
}
.dsg-group-header:hover .dsg-group-actions,
.dsg-group-header:focus-within .dsg-group-actions { opacity: 1; }
.dsg-group-actions .dsg-icon-button { width: 22px; height: 22px; color: var(--dsw-alias-label-tertiary); }
.dsg-group-body { display: flex; flex-direction: column; min-width: 0; }
.dsg-session {
  display: flex;
  align-items: center;
  min-width: 0;
  height: 32px;
  padding-left: calc(var(--dsh-sidebar-row-padding, 8px) + 22px);
  padding-right: 2px;
  border-radius: var(--dsw-radius-md, 8px);
  color: var(--dsw-alias-label-primary);
}
.dsg-session:hover, .dsg-session.is-selected {
  background-color: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
}
.dsg-session.is-archived .dsg-session-title,
.dsg-session.is-archived .dsg-time { color: var(--dsw-alias-label-tertiary); }
.dsg-session.is-dragging { opacity: 0.55; }
.dsg-session-open {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  -webkit-user-select: none;
  user-select: none;
}
.dsg-dot-slot {
  flex: none;
  width: 14px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.dsg-dot { display: block; width: 8px; height: 8px; border-radius: 50%; }
.dsg-dot.is-running { background-color: var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary)); }
.dsg-dot.is-warning { background-color: var(--dsw-alias-state-warn-primary); }
.dsg-dot.is-error { background-color: var(--dsw-alias-state-error-primary); }
.dsg-dot.is-success { background-color: var(--dsw-alias-state-success-primary); }
.dsg-session-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  line-height: 20px;
}
.dsg-session-pin {
  flex: none;
  display: inline-flex;
  align-items: center;
  margin-left: 1px;
  color: var(--dsw-alias-label-tertiary);
}
.dsg-unarchive-button {
  flex: none;
  margin-left: 4px;
  padding: 3px 5px;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-brand-primary);
  font: inherit;
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
  cursor: pointer;
}
.dsg-unarchive-button:hover { background-color: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2)); }
.dsg-unarchive-button:disabled { opacity: 0.5; cursor: default; }
.dsg-session-tail {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 24px;
  margin-left: 4px;
}
.dsg-time {
  color: var(--dsw-alias-label-tertiary);
  font-size: 10px;
  line-height: 16px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  transition: opacity 100ms ease;
}
.dsg-session-actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 0;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}
.dsg-session:hover .dsg-session-actions,
.dsg-session:focus-within .dsg-session-actions,
.dsg-session.has-chooser .dsg-session-actions {
  width: auto;
  margin-left: 6px;
  overflow: visible;
  opacity: 1;
  pointer-events: auto;
}
.dsg-session-actions .dsg-assign-button {
  width: 24px;
  height: 24px;
  color: var(--dsw-alias-label-tertiary);
}
.dsg-session-actions .dsg-assign-button.is-assigned { color: var(--dsw-alias-brand-primary); }
.dsg-session:hover .dsg-time,
.dsg-session:focus-within .dsg-time,
.dsg-session.has-chooser .dsg-time { display: none; }
.dsg-editor { display: flex; flex-direction: column; gap: 4px; min-width: 0; padding: 3px 8px 5px calc(var(--dsh-sidebar-row-padding, 8px) + 22px); }
.dsg-editor-row { display: flex; align-items: center; gap: 4px; min-width: 0; }
.dsg-input {
  flex: 1;
  width: 0;
  min-width: 0;
  height: 28px;
  margin: 0;
  padding: 0 7px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm, 6px);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
}
.dsg-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.dsg-input:focus { border-color: var(--dsw-alias-brand-primary); }
.dsg-small-button {
  flex: none;
  height: 26px;
  margin: 0;
  padding: 0 8px;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background-color: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: 26px;
  white-space: nowrap;
  cursor: pointer;
}
.dsg-small-button:hover { background-color: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-1)); }
.dsg-small-button.is-primary { background-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); }
.dsg-small-button.is-danger { background-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-bg-base); }
.dsg-small-button:disabled { opacity: 0.55; cursor: default; }
.dsg-editor-error {
  padding-left: 2px;
  color: var(--dsw-alias-state-error-primary);
  font-size: 11px;
  line-height: 16px;
  overflow-wrap: anywhere;
}
.dsg-confirm {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 2px 8px 5px calc(var(--dsh-sidebar-row-padding, 8px) + 18px);
  padding: 8px;
  border-radius: var(--dsw-radius-sm, 6px);
  background-color: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 17px;
}
.dsg-confirm-text { overflow-wrap: anywhere; }
.dsg-confirm-actions { display: flex; justify-content: flex-end; gap: 4px; }
.dsg-chooser {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 2px 6px 5px calc(var(--dsh-sidebar-row-padding, 8px) + 16px);
  padding: 6px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md, 8px);
  background-color: var(--dsw-alias-bg-layer-1);
}
.dsg-chooser-title {
  padding: 0 4px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
}
.dsg-chooser-options { display: flex; flex-direction: column; gap: 1px; max-height: 180px; overflow-y: auto; }
.dsg-option {
  display: flex;
  align-items: center;
  gap: 5px;
  width: 100%;
  min-height: 28px;
  margin: 0;
  padding: 2px 6px;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 18px;
  text-align: left;
  cursor: pointer;
}
.dsg-option:hover { background-color: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2)); }
.dsg-option.is-selected { color: var(--dsw-alias-brand-primary); }
.dsg-option-check {
  flex: none;
  width: 12px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-brand-primary);
}
.dsg-option-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsg-option.is-add { color: var(--dsw-alias-brand-primary); font-size: 12px; }
.dsg-chooser-separator { flex: none; height: 0.5px; margin: 2px 0; background-color: var(--dsw-alias-border-l1); }
.dsg-chooser .dsg-editor { padding: 2px 0 0; }
.dsg-footer {
  flex: none;
  padding: 3px 8px 4px;
  border-top: 0.5px solid var(--dsw-alias-border-l1);
}
.dsg-footer-button {
  width: 100%;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0 6px;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font: inherit;
  font-size: 11px;
  line-height: 16px;
  cursor: pointer;
}
.dsg-footer-button:hover {
  background-color: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-secondary);
}
.dsg-rail { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
.dsg-rail-button {
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
}
.dsg-rail-button:hover { background-color: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2)); }
@media (hover: none) {
  .dsg-group-actions { opacity: 1; }
  .dsg-time { display: none; }
  .dsg-group-actions .dsg-icon-button,
  .dsg-workspace .dsg-icon-button,
  .dsg-session-actions .dsg-assign-button { width: 28px; height: 28px; }
  .dsg-session-tail { height: 28px; }
  .dsg-session-actions {
    width: auto;
    margin-left: 0;
    overflow: visible;
    opacity: 1;
    pointer-events: auto;
  }
  .dsg-banner-dismiss { width: 24px; height: 24px; }
}
@media (prefers-reduced-motion: reduce) {
  .dsg-chevron, .dsg-group-actions, .dsg-time { transition: none; }
}
`;

    function makeIcon(children, options) {
      const opts = options || {};
      return function Icon(props) {
        const size = props && props.size !== undefined ? props.size : 14;
        const attrs = {
          viewBox: '0 0 16 16', width: size, height: size, 'aria-hidden': 'true', focusable: 'false',
          fill: opts.fill ? 'currentColor' : 'none',
          className: props && props.className ? props.className : undefined,
        };
        if (!opts.fill) {
          attrs.stroke = 'currentColor';
          attrs.strokeWidth = opts.strokeWidth === undefined ? 1.5 : opts.strokeWidth;
          attrs.strokeLinecap = 'round';
          attrs.strokeLinejoin = 'round';
        }
        return h('svg', attrs, children);
      };
    }

    const IconChevron = makeIcon([h('path', { key: 'p', d: 'M6 3.2 10.8 8 6 12.8' })]);
    const IconFolder = makeIcon([h('path', { key: 'p', d: 'M1.8 4.2c0-.6.4-1 1-1h3l1.4 1.5h6c.6 0 1 .4 1 1v6.4c0 .6-.4 1-1 1H2.8c-.6 0-1-.4-1-1V4.2Z' })], { strokeWidth: 1.3 });
    const IconFolderPlus = makeIcon([
      h('path', { key: 'p', d: 'M1.8 4.2c0-.6.4-1 1-1h3l1.4 1.5h6c.6 0 1 .4 1 1v6.4c0 .6-.4 1-1 1H2.8c-.6 0-1-.4-1-1V4.2Z' }),
      h('path', { key: 'a', d: 'M8 6.8v3.8M6.1 8.7h3.8' }),
    ], { strokeWidth: 1.3 });
    const IconPlus = makeIcon([h('path', { key: 'p', d: 'M8 3v10M3 8h10' })]);
    const IconSearch = makeIcon([
      h('circle', { key: 'c', cx: 7, cy: 7, r: 4.25 }),
      h('path', { key: 'l', d: 'm10.25 10.25 3 3' }),
    ], { strokeWidth: 1.4 });
    const IconClose = makeIcon([h('path', { key: 'p', d: 'm4 4 8 8M12 4l-8 8' })], { strokeWidth: 1.4 });
    const IconTag = makeIcon([
      h('path', { key: 'p', d: 'M8.5 2.3H3.2a.9.9 0 0 0-.9.9v5.3l5.8 5.7 5.6-5.6-5.2-5.3Z' }),
      h('circle', { key: 'c', cx: 5.5, cy: 5.5, r: 1 }),
    ], { strokeWidth: 1.35 });
    const IconEdit = makeIcon([
      h('path', { key: 'p', d: 'M3 13l.7-3 7-7a1.1 1.1 0 0 1 1.6 0l.7.7a1.1 1.1 0 0 1 0 1.6l-7 7L3 13Z' }),
      h('path', { key: 'l', d: 'm9.5 3.8 2.7 2.7' }),
    ], { strokeWidth: 1.35 });
    const IconTrash = makeIcon([
      h('path', { key: 'a', d: 'M3 4.5h10M6 4.5V2.7h4v1.8M4.5 4.5l.6 8.8h5.8l.6-8.8M6.8 7v3.8M9.2 7v3.8' }),
    ], { strokeWidth: 1.3 });
    const IconCheck = makeIcon([h('path', { key: 'p', d: 'M3.2 8.2l3 3 6.6-6.8' })], { strokeWidth: 1.6 });
    const IconPin = makeIcon([h('path', { key: 'p', d: 'M5 2.2h6a.8.8 0 0 1 .8.8v9.2L8 9.6l-3.8 2.6V3A.8.8 0 0 1 5 2.2Z' })], { fill: true });
    const IconInbox = makeIcon([
      h('path', { key: 'p', d: 'M2.5 9.2V4A1.2 1.2 0 0 1 3.7 2.8h8.6A1.2 1.2 0 0 1 13.5 4v5.2M2.5 9.2h3.2l.8 1.5h3l.8-1.5h3.2v2.6a1.2 1.2 0 0 1-1.2 1.2H3.7a1.2 1.2 0 0 1-1.2-1.2V9.2Z' }),
    ], { strokeWidth: 1.3 });
    const IconChatAdd = makeIcon([
      h('path', { key: 'p', d: 'M2.7 3.1h10.6v8.1H8.4l-3 2.5v-2.5H2.7V3.1Z' }),
      h('path', { key: 'a', d: 'M8 5v4.4M5.8 7.2h4.4' }),
    ], { strokeWidth: 1.35 });
    const IconGroups = makeIcon([
      h('rect', { key: 'a', x: 2.2, y: 2.6, width: 11.6, height: 4.3, rx: 1.3 }),
      h('rect', { key: 'b', x: 4.2, y: 9.1, width: 9.6, height: 4.3, rx: 1.3 }),
    ], { strokeWidth: 1.4 });

    // ---------------------------------------------------------------------
    // Browser-local persistence. Groups are view data, never session events.
    // ---------------------------------------------------------------------

    function loadStoredData() {
      try {
        const storage = globalThis.localStorage;
        if (!storage) return { data: emptyData(), error: 'write' };
        const raw = storage.getItem(STORAGE_KEY);
        if (raw === null) return { data: emptyData(), error: null };
        return { data: normalizeData(JSON.parse(raw)), error: null };
      } catch (error) {
        return { data: emptyData(), error: 'read' };
      }
    }

    function useGroupingData() {
      const initial = useRef(null);
      if (initial.current === null) initial.current = loadStoredData();
      const [data, setData] = useState(initial.current.data);
      const [storageError, setStorageError] = useState(initial.current.error);
      const skipFirstWrite = useRef(initial.current.error === 'read');
      useEffect(() => {
        if (skipFirstWrite.current) {
          skipFirstWrite.current = false;
          return;
        }
        try {
          globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
          setStorageError(null);
        } catch (error) {
          setStorageError('write');
        }
      }, [data]);
      useEffect(() => {
        const onStorage = (event) => {
          if (event.key === null || (event.key === STORAGE_KEY && event.newValue === null)) {
            setData(emptyData());
            setStorageError(null);
            return;
          }
          if (event.key !== STORAGE_KEY || typeof event.newValue !== 'string') return;
          try {
            setData(normalizeData(JSON.parse(event.newValue)));
            setStorageError(null);
          } catch (error) {
            setStorageError('read');
          }
        };
        globalThis.addEventListener('storage', onStorage);
        return () => { globalThis.removeEventListener('storage', onStorage); };
      }, []);
      return [data, setData, storageError];
    }

    // ---------------------------------------------------------------------
    // Small controls.
    // ---------------------------------------------------------------------

    function GroupNameForm(props) {
      const { initial = '', placeholder, submitLabel, onSubmit, onCancel, t } = props;
      const [value, setValue] = useState(initial);
      const [error, setError] = useState(null);
      const submit = (event) => {
        if (event) {
          event.preventDefault();
          event.stopPropagation();
        }
        const failure = onSubmit(value);
        if (failure) setError(failure);
      };
      return h('form', {
        className: 'dsg-editor',
        onSubmit: submit,
        onKeyDown: (event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          onCancel();
        },
      },
      h('div', { className: 'dsg-editor-row' },
        h('input', {
          className: 'dsg-input',
          type: 'text',
          value,
          placeholder,
          maxLength: MAX_NAME,
          autoFocus: true,
          'aria-label': placeholder,
          'aria-invalid': error ? true : undefined,
          onChange: (event) => {
            setValue(event.target.value);
            if (error) setError(null);
          },
          onFocus: (event) => {
            if (initial) event.currentTarget.select();
          },
        }),
        h('button', { type: 'submit', className: 'dsg-small-button is-primary' }, submitLabel),
        h('button', {
          type: 'button',
          className: 'dsg-small-button',
          onClick: (event) => { event.stopPropagation(); onCancel(); },
        }, t('cancel'))
      ),
      error ? h('div', { className: 'dsg-editor-error', role: 'alert' }, error) : null
      );
    }

    function AssignChooser(props) {
      const { groups, currentGroupId, t, onPick, onCreateAndAssign, onClose } = props;
      const [creating, setCreating] = useState(false);
      const chooserRef = useRef(null);
      const addButtonRef = useRef(null);
      const restoreAddFocusRef = useRef(false);
      useEffect(() => {
        const node = chooserRef.current;
        if (!node) return;
        const target = node.querySelector('.dsg-option.is-selected') || node.querySelector('button');
        if (target) target.focus({ preventScroll: true });
      }, []);
      useEffect(() => {
        if (creating || !restoreAddFocusRef.current) return;
        restoreAddFocusRef.current = false;
        if (addButtonRef.current) addButtonRef.current.focus({ preventScroll: true });
      }, [creating]);
      const groupOptions = groups.map((group) => {
        const selected = currentGroupId === group.id;
        return h('button', {
          key: group.id,
          type: 'button',
          className: 'dsg-option' + (selected ? ' is-selected' : ''),
          'aria-pressed': selected,
          onClick: (event) => { event.stopPropagation(); onPick(group.id); },
        },
        h('span', { className: 'dsg-option-check', 'aria-hidden': 'true' }, selected ? h(IconCheck, { size: 12 }) : null),
        h('span', { className: 'dsg-option-name' }, group.name));
      });
      return h('div', {
        ref: chooserRef,
        className: 'dsg-chooser',
        role: 'group',
        'aria-label': t('session.chooseGroup'),
        onKeyDown: (event) => {
          if (event.key === 'Escape' && !creating) {
            event.preventDefault();
            event.stopPropagation();
            onClose();
          }
        },
      },
      h('div', { className: 'dsg-chooser-title' }, t('session.chooseGroup')),
      groups.length > 0 ? h('div', { className: 'dsg-chooser-options' }, groupOptions) : null,
      groups.length > 0 ? h('div', { className: 'dsg-chooser-separator', 'aria-hidden': 'true' }) : null,
      groups.length > 0
        ? h('div', { className: 'dsg-chooser-options' },
          h('button', {
            type: 'button',
            className: 'dsg-option' + (currentGroupId === null ? ' is-selected' : ''),
            'aria-pressed': currentGroupId === null,
            onClick: (event) => { event.stopPropagation(); onPick(null); },
          },
          h('span', { className: 'dsg-option-check', 'aria-hidden': 'true' }, currentGroupId === null ? h(IconCheck, { size: 12 }) : null),
          h('span', { className: 'dsg-option-name' }, t('session.removeGroup'))))
        : null,
      creating
        ? h(GroupNameForm, {
          placeholder: t('session.newGroupPlaceholder'),
          submitLabel: t('create'),
          onSubmit: onCreateAndAssign,
          onCancel: () => { restoreAddFocusRef.current = true; setCreating(false); },
          t,
        })
        : h('button', {
          type: 'button',
          className: 'dsg-option is-add',
          ref: addButtonRef,
          onClick: (event) => { event.stopPropagation(); setCreating(true); },
        },
        h(IconPlus, { size: 12 }),
        h('span', { className: 'dsg-option-name' }, t('session.createAndAssign')))
      );
    }

    function statusIndicator(status, summary, t) {
      if (status) {
        const pending = status.pendingInteraction && status.pendingInteraction.kind;
        if (pending === 'approval') return { state: 'warning', label: t('status.waitingApproval') };
        if (pending === 'plan-review') return { state: 'warning', label: t('status.planReview') };
        if (pending === 'question') return { state: 'warning', label: t('status.waitingAnswer') };
        const running = status.running === undefined ? summary.running : status.running;
        if (running === true) return { state: 'running', label: t('status.running') };
        if (status.completionUnread === true) {
          return status.completionFailed === true
            ? { state: 'error', label: t('status.failed') }
            : { state: 'success', label: t('status.unread') };
        }
        return null;
      }
      return summary.running === true ? { state: 'running', label: t('status.running') } : null;
    }

    function SessionRow(props) {
      const {
        summary, displayTitle, isCurrent, isArchived, isPinned, isGrouped, status, t, now,
        assigning, busy, onOpen, onArchivedOpen, onAssignToggle, onUnarchive, onDragStart, onDragEnd,
        useContextMenu, renderFactorySlot,
      } = props;
      const indicator = isArchived ? null : statusIndicator(status, summary, t);
      const menuOpener = React.useId();
      const menuTarget = { kind: 'session', value: { sessionId: summary.id, displayTitle } };
      const menuBindings = typeof useContextMenu === 'function' ? useContextMenu() : null;
      const menuTrigger = menuBindings
        ? menuBindings.getTriggerProps(menuTarget, { tabIndex: -1 }, menuOpener)
        : {};
      const menuButton = typeof renderFactorySlot === 'function'
        ? renderFactorySlot('contextMenu.button', {
          target: menuTarget, label: t('session.actionsAria', { title: displayTitle }), size: 'row', opener: menuOpener,
        })
        : null;
      const hasAssignAction = typeof onAssignToggle === 'function';
      const classes = ['dsg-session'];
      if (isCurrent) classes.push('is-selected');
      if (isArchived) classes.push('is-archived');
      if (assigning) classes.push('has-chooser');
      if (props.dragging) classes.push('is-dragging');
      return h('div', {
        className: classes.join(' '),
        'data-session-id': summary.id,
        'data-assigned': isGrouped ? 'true' : 'false',
        draggable: typeof onDragStart === 'function',
        onDragStart,
        onDragEnd,
        ...menuTrigger,
      },
      h('button', {
        type: 'button',
        className: 'dsg-session-open',
        onClick: () => { if (isArchived) onArchivedOpen(); else onOpen(); },
        'aria-current': isCurrent ? 'true' : undefined,
        title: isArchived ? t('session.archived') : undefined,
      },
      h('span', {
        className: 'dsg-dot-slot',
        role: indicator ? 'img' : undefined,
        'aria-label': indicator ? indicator.label : undefined,
        'aria-hidden': indicator ? undefined : 'true',
      }, indicator ? h('span', { className: 'dsg-dot is-' + indicator.state }) : null),
      h('span', { className: 'dsg-session-title' }, displayTitle),
      isPinned && !isArchived
        ? h('span', { className: 'dsg-session-pin', role: 'img', 'aria-label': t('row.pinned'), title: t('row.pinned') }, h(IconPin, { size: 11 }))
        : null),
      isArchived
        ? h('button', {
          type: 'button',
          className: 'dsg-unarchive-button',
          disabled: busy === true,
          onClick: (event) => { event.stopPropagation(); onUnarchive(); },
        }, t('session.unarchive'))
        : null,
      h('span', { className: 'dsg-session-tail' },
        summary.blank ? null : h('span', { className: 'dsg-time' }, relativeLabel(summary.updatedAt, now, t)),
        (hasAssignAction || menuButton)
          ? h('span', { className: 'dsg-session-actions' },
            hasAssignAction
              ? h('button', {
                type: 'button',
                className: 'dsg-icon-button dsg-assign-button' + (isGrouped ? ' is-assigned' : ''),
                title: t('session.assign'),
                'aria-label': t('session.assignAria', { title: displayTitle }),
                'aria-expanded': assigning === true,
                onClick: (event) => { event.stopPropagation(); onAssignToggle(); },
              }, h(IconTag, { size: 14 }))
              : null,
            menuButton)
          : null)
      );
    }

    // ---------------------------------------------------------------------
    // Sidebar browser, rendered into the shipped sidebar.workspaces hole.
    // A lower priority shadows the shipped browser without redeclaring its
    // child slots; disabling this plugin restores the shipped browser.
    // ---------------------------------------------------------------------

    function SessionGroupsBrowser(props) {
      const {
        wide, expandSidebar, useSectionScroller, useSessions, useWorkspaces,
        useSessionStatus, usePanelInfo, t, addWorkspace, openSession, startSession, unarchiveSession,
        useContextMenu, renderFactorySlot, insertWorkspaceBefore,
        subscribeWorkspaceActions, deleteWorkspace, subscribeForkNotice,
      } = props;
      const list = useSessions((snapshot) => snapshot);
      const workspaceSnapshot = useWorkspaces((snapshot) => snapshot);
      const statuses = useSessionStatus((snapshot) => snapshot);
      const panelActive = usePanelInfo((info) => info.activePanelId !== null);
      const sectionScroller = typeof useSectionScroller === 'function' ? useSectionScroller() : null;
      const bindScrollerRef = sectionScroller && sectionScroller.bindScrollerRef;

      const [data, setData, storageError] = useGroupingData();
      const [searchOpen, setSearchOpen] = useState(false);
      const [query, setQuery] = useState('');
      const [editor, setEditor] = useState(null);
      const [confirmDelete, setConfirmDelete] = useState(null);
      const [workspaceDelete, setWorkspaceDelete] = useState(null);
      const [deletingWorkspace, setDeletingWorkspace] = useState(false);
      const [assigning, setAssigning] = useState(null);
      const [notice, setNotice] = useState(null);
      const [adding, setAdding] = useState(false);
      const [busySessions, setBusySessions] = useState(() => new Set());
      const [dragState, setDragState] = useState(null);
      const [workspaceReorder, setWorkspaceReorder] = useState(null);
      const [dropTarget, setDropTarget] = useState(null);
      const [now, setNow] = useState(() => Date.now());
      const searchRef = useRef(null);
      const searchButtonRef = useRef(null);
      const rootRef = useRef(null);
      const busyUnarchiveRef = useRef(new Set());
      const assignOriginRef = useRef(null);
      const editorOriginRef = useRef(null);
      const confirmOriginRef = useRef(null);
      const previousAssigningRef = useRef(null);
      const previousEditorRef = useRef(null);
      const previousConfirmRef = useRef(null);
      const previousSearchOpenRef = useRef(false);
      const previousRunningRef = useRef(null);
      const pendingRevealRef = useRef([]);
      const workspaceMenuBindings = typeof useContextMenu === 'function' ? useContextMenu() : null;

      useEffect(() => {
        if (typeof subscribeWorkspaceActions !== 'function') return undefined;
        return subscribeWorkspaceActions((action) => {
          if (action === null || action === undefined || action.action !== 'delete') return;
          setDeletingWorkspace(false);
          setWorkspaceDelete({ workspaceId: action.workspaceId, displayTitle: action.displayTitle });
        });
      }, [subscribeWorkspaceActions]);
      useEffect(() => {
        if (typeof subscribeForkNotice !== 'function') return undefined;
        return subscribeForkNotice((nextNotice) => { setNotice(nextNotice); });
      }, [subscribeForkNotice]);

      useEffect(() => {
        const timer = globalThis.setInterval(() => { setNow(Date.now()); }, 30000);
        return () => { globalThis.clearInterval(timer); };
      }, []);
      useEffect(() => {
        if (searchOpen && wide && searchRef.current) searchRef.current.focus();
      }, [searchOpen, wide]);
      useEffect(() => {
        if (!notice || notice.tone === 'error') return;
        const timer = globalThis.setTimeout(() => { setNotice(null); }, 4000);
        return () => { globalThis.clearTimeout(timer); };
      }, [notice]);

      // Keyboard dismissal works even while focus is still on the row button
      // that opened an inline surface. Form-local Escape handling stops
      // propagation first, so Escape in a name field only cancels that field.
      useEffect(() => {
        if (!assigning) return undefined;
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          setAssigning(null);
        };
        globalThis.document.addEventListener('keydown', onKeyDown);
        return () => { globalThis.document.removeEventListener('keydown', onKeyDown); };
      }, [assigning]);
      useEffect(() => {
        if (!confirmDelete) return undefined;
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          setConfirmDelete(null);
        };
        globalThis.document.addEventListener('keydown', onKeyDown);
        return () => { globalThis.document.removeEventListener('keydown', onKeyDown); };
      }, [confirmDelete]);
      useEffect(() => {
        if (!workspaceDelete) return undefined;
        const onKeyDown = (event) => {
          if (event.key !== 'Escape' || deletingWorkspace) return;
          event.preventDefault();
          event.stopPropagation();
          setWorkspaceDelete(null);
        };
        globalThis.document.addEventListener('keydown', onKeyDown);
        return () => { globalThis.document.removeEventListener('keydown', onKeyDown); };
      }, [workspaceDelete, deletingWorkspace]);

      const activeElement = () => {
        const doc = globalThis.document;
        return doc && doc.activeElement && doc.activeElement !== doc.body ? doc.activeElement : null;
      };
      const focusIfIdle = (target) => {
        const doc = globalThis.document;
        if (!doc || !target || !target.isConnected || typeof target.focus !== 'function') return;
        if (doc.activeElement && doc.activeElement !== doc.body) return;
        target.focus({ preventScroll: true });
      };
      const workspaceToggle = (workspaceId) => {
        const root = rootRef.current;
        if (!root) return null;
        for (const section of root.querySelectorAll('.dsg-workspace-section')) {
          if (section.getAttribute('data-workspace-id') === workspaceId) return section.querySelector('.dsg-workspace-toggle');
        }
        return null;
      };
      const rowButton = (sessionId, selector) => {
        const root = rootRef.current;
        if (!root) return null;
        for (const row of root.querySelectorAll('[data-session-id]')) {
          if (row.getAttribute('data-session-id') === sessionId) return row.querySelector(selector);
        }
        return null;
      };

      // Return focus after a transient inline surface closes. If the row
      // moved, focus its new row control; after a deleted group, fall back to
      // the workspace header rather than dropping keyboard focus to <body>.
      useEffect(() => {
        const previous = previousAssigningRef.current;
        previousAssigningRef.current = assigning;
        if (previous === null || assigning !== null) return;
        const origin = assignOriginRef.current;
        assignOriginRef.current = null;
        let target = origin && origin.element;
        if (!target || !target.isConnected) {
          target = origin ? rowButton(origin.sessionId, '.dsg-assign-button') || rowButton(origin.sessionId, '.dsg-session-open') : null;
        }
        focusIfIdle(target);
      }, [assigning]);
      useEffect(() => {
        const previous = previousEditorRef.current;
        previousEditorRef.current = editor;
        if (previous === null || editor !== null) return;
        const origin = editorOriginRef.current;
        editorOriginRef.current = null;
        let target = origin && origin.element;
        if (!target || !target.isConnected) {
          target = workspaceToggle(origin && origin.workspaceId);
        }
        focusIfIdle(target);
      }, [editor]);
      useEffect(() => {
        const previous = previousConfirmRef.current;
        previousConfirmRef.current = confirmDelete;
        if (previous === null || confirmDelete !== null) return;
        const origin = confirmOriginRef.current;
        confirmOriginRef.current = null;
        let target = origin && origin.element;
        if (!target || !target.isConnected) target = workspaceToggle(origin && origin.workspaceId);
        focusIfIdle(target);
      }, [confirmDelete]);
      useEffect(() => {
        const wasOpen = previousSearchOpenRef.current;
        previousSearchOpenRef.current = searchOpen;
        if (wasOpen && !searchOpen && wide) focusIfIdle(searchButtonRef.current);
      }, [searchOpen, wide]);

      const rawCurrentId = findCurrentSessionId(list);
      const currentId = panelActive ? undefined : rawCurrentId;

      const archivedIds = workspaceSnapshot.archivedSessionIds || [];
      const archivedSet = new Set(archivedIds);
      const pinnedIds = workspaceSnapshot.pinnedSessionIds || [];
      const needle = query.trim().toLocaleLowerCase();
      const searchActive = needle !== '';
      const models = workspaceSnapshot.items.map((workspace) => {
        const title = displayWorkspaceTitle(workspace, t);
        const partition = partitionGroupedSessions({
          workspace, list, data, currentId: rawCurrentId, archivedSessionIds: archivedIds,
          pinnedSessionIds: pinnedIds, showArchived: data.showArchived, query: needle, workspaceTitle: title,
        });
        return {
          workspace, workspaceId: workspace.workspaceId, title, path: workspace.path || '',
          containsCurrent: currentId !== undefined && workspace.sessionIds.includes(currentId),
          ...partition,
        };
      });
      const straySessions = computeStraySessions({
        workspaces: workspaceSnapshot.items, list, currentId: rawCurrentId, archivedSessionIds: archivedIds,
        pinnedSessionIds: pinnedIds, showArchived: data.showArchived, query: needle,
      });
      const totalShown = models.reduce((total, model) => total + model.total, 0) + straySessions.length;
      const ready = workspaceSnapshot.phase === 'ready' && list.phase === 'ready';
      const archivedCount = archivedIds.length;

      // A task that was running when the status snapshot was taken and has
      // stopped now is finished. If its group/workspace/bucket was folded,
      // open that path automatically so the finished result (and its green
      // unread or red failure dot) becomes visible in the sidebar. Paused
      // approval/question states are excluded by completedSessionIds.
      useEffect(() => {
        const previous = previousRunningRef.current;
        const completed = completedSessionIds(previous, statuses, archivedIds);
        previousRunningRef.current = runningStates(statuses);
        if (completed.length > 0) pendingRevealRef.current.push(...completed);
        if (!ready || pendingRevealRef.current.length === 0) return;
        const completedIds = [...new Set(pendingRevealRef.current)];
        pendingRevealRef.current = [];
        setData((previousData) => revealCompletedSessions(
          previousData, completedIds, workspaceSnapshot.items, archivedIds,
        ));
      }, [statuses, ready, workspaceSnapshot.items, archivedIds]);

      const openSearch = () => {
        assignOriginRef.current = null;
        editorOriginRef.current = null;
        confirmOriginRef.current = null;
        setEditor(null);
        setConfirmDelete(null);
        setAssigning(null);
        setSearchOpen(true);
      };
      const closeSearch = () => {
        setQuery('');
        setSearchOpen(false);
      };
      const handleAddWorkspace = async () => {
        if (adding) return;
        setAdding(true);
        try {
          const created = await addWorkspace();
          if (created) {
            setNotice({ tone: 'success', text: t('workspace.added', { name: displayWorkspaceTitle(created, t) }) });
            closeSearch();
          }
        } catch (error) {
          setNotice({ tone: 'error', text: t('workspace.addError', { message: errorMessage(error) }) });
        } finally {
          setAdding(false);
        }
      };
      const handleNewSession = (workspaceId) => {
        setData((previous) => setWorkspaceCollapsed(previous, workspaceId, false));
        try {
          startSession(workspaceId);
        } catch (error) {
          setNotice({ tone: 'error', text: t('session.actionFailed', { message: errorMessage(error) }) });
        }
      };
      const handleOpen = (sessionId) => {
        try {
          openSession(sessionId);
        } catch (error) {
          setNotice({ tone: 'error', text: t('session.actionFailed', { message: errorMessage(error) }) });
        }
      };
      const handleUnarchive = async (sessionId) => {
        if (busyUnarchiveRef.current.has(sessionId)) return;
        busyUnarchiveRef.current.add(sessionId);
        setBusySessions(new Set(busyUnarchiveRef.current));
        try {
          await unarchiveSession(sessionId);
          setNotice({ tone: 'success', text: t('session.unarchived') });
        } catch (error) {
          setNotice({ tone: 'error', text: t('session.actionFailed', { message: errorMessage(error) }) });
        } finally {
          busyUnarchiveRef.current.delete(sessionId);
          setBusySessions(new Set(busyUnarchiveRef.current));
        }
      };

      const openNewGroupEditor = (workspaceId) => {
        editorOriginRef.current = { element: activeElement(), workspaceId };
        assignOriginRef.current = null;
        confirmOriginRef.current = null;
        setConfirmDelete(null);
        setAssigning(null);
        setEditor((current) => current && current.type === 'new' && current.workspaceId === workspaceId
          ? current : { type: 'new', workspaceId });
        setData((previous) => setWorkspaceCollapsed(previous, workspaceId, false));
      };
      const openRenameEditor = (workspaceId, groupId) => {
        editorOriginRef.current = { element: activeElement(), workspaceId };
        assignOriginRef.current = null;
        confirmOriginRef.current = null;
        setConfirmDelete(null);
        setAssigning(null);
        setEditor({ type: 'rename', workspaceId, groupId });
      };
      const submitNewGroup = (workspaceId, name) => {
        const result = addGroup(data, workspaceId, name);
        if (result.error) return groupErrorText(result.error, t);
        setData(result.data);
        setEditor(null);
        return null;
      };
      const submitRenameGroup = (workspaceId, groupId, name) => {
        const result = renameGroup(data, workspaceId, groupId, name);
        if (result.error) return groupErrorText(result.error, t);
        if (result.data !== data) setData(result.data);
        setEditor(null);
        return null;
      };
      const deleteGroupNow = (workspaceId, groupId) => {
        setData((previous) => {
          let next = removeGroup(previous, workspaceId, groupId);
          if (next === previous) return previous;
          // The confirmation promises the sessions move to Ungrouped; make
          // sure a previously folded Ungrouped bucket reveals that result.
          next = setUngroupedCollapsed(next, workspaceId, false);
          return next;
        });
        setConfirmDelete(null);
        setAssigning(null);
        setEditor((current) => current && current.type === 'rename'
          && current.workspaceId === workspaceId && current.groupId === groupId ? null : current);
      };
      const cancelWorkspaceDelete = () => {
        if (deletingWorkspace) return;
        setWorkspaceDelete(null);
      };
      const confirmWorkspaceDelete = async () => {
        if (workspaceDelete === null || deletingWorkspace || typeof deleteWorkspace !== 'function') return;
        setDeletingWorkspace(true);
        try {
          await deleteWorkspace(workspaceDelete.workspaceId);
          setWorkspaceDelete(null);
          setNotice({ tone: 'success', text: t('workspace.deleted', { name: workspaceDelete.displayTitle }) });
        } catch (error) {
          setNotice({ tone: 'error', text: t('workspace.deleteError', { message: errorMessage(error) }) });
        } finally {
          setDeletingWorkspace(false);
        }
      };
      const handleAssign = (sessionId, workspaceId, targetGroupId) => {
        setData((previous) => {
          let next = assignSession(previous, sessionId, targetGroupId);
          if (next === previous) return previous;
          if (targetGroupId) {
            const group = getGroups(next, workspaceId).find((candidate) => candidate.id === targetGroupId);
            if (group && group.collapsed) next = toggleGroupCollapsed(next, workspaceId, targetGroupId);
          } else {
            next = setUngroupedCollapsed(next, workspaceId, false);
          }
          return next;
        });
        setAssigning(null);
      };
      const handleCreateAndAssign = (sessionId, workspaceId, name) => {
        const result = addGroup(data, workspaceId, name);
        if (result.error) return groupErrorText(result.error, t);
        setData(assignSession(result.data, sessionId, result.groupId));
        setAssigning(null);
        return null;
      };
      const toggleWorkspace = (workspaceId) => {
        setData((previous) => setWorkspaceCollapsed(previous, workspaceId, previous.collapsedWorkspaces[workspaceId] !== true));
      };
      const toggleUngrouped = (workspaceId) => {
        setData((previous) => setUngroupedCollapsed(previous, workspaceId, previous.collapsedUngrouped[workspaceId] !== true));
      };
      const handleDragStart = (event, sessionId, workspaceId) => {
        setAssigning(null);
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = 'move';
          try {
            event.dataTransfer.setData(DRAG_TYPE, JSON.stringify({ sessionId, workspaceId }));
            event.dataTransfer.setData('text/plain', sessionId);
          } catch (error) {
            // The drag state below still drives grouping inside this sidebar.
          }
        }
        setDragState({ sessionId, workspaceId });
      };
      const handleDragEnd = () => {
        setDragState(null);
        setDropTarget(null);
      };
      const handleWorkspaceDragStart = (event, workspaceId) => {
        if (typeof insertWorkspaceBefore !== 'function') return;
        setDragState(null);
        setDropTarget(null);
        setAssigning(null);
        setEditor(null);
        setConfirmDelete(null);
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = 'move';
          try {
            event.dataTransfer.setData(WORKSPACE_DRAG_TYPE, workspaceId);
            event.dataTransfer.setData('text/plain', workspaceId);
          } catch (error) {
            // The in-memory reorder state below remains authoritative for this drag.
          }
        }
        setWorkspaceReorder({ workspaceId, over: null });
      };
      const handleWorkspaceDragEnd = () => {
        setWorkspaceReorder(null);
      };
      const handleWorkspaceDragOver = (event, targetId) => {
        if (!workspaceReorder || workspaceReorder.workspaceId === targetId) return;
        event.preventDefault();
        event.stopPropagation();
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
        const rect = event.currentTarget.getBoundingClientRect();
        const half = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
        setWorkspaceReorder((previous) => {
          if (previous === null || (previous.over !== null && previous.over.id === targetId && previous.over.half === half)) {
            return previous;
          }
          return { ...previous, over: { id: targetId, half } };
        });
      };
      const handleWorkspaceDrop = (event, targetId) => {
        if (!workspaceReorder) return;
        event.preventDefault();
        event.stopPropagation();
        const rect = event.currentTarget.getBoundingClientRect();
        const half = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
        const active = workspaceReorder;
        setWorkspaceReorder(null);
        if (active.workspaceId === targetId) return;
        const order = workspaceSnapshot.items.map((workspace) => workspace.workspaceId);
        const move = workspaceReorderAnchor(order, active.workspaceId, targetId, half);
        if (move === null) return;
        try {
          Promise.resolve(insertWorkspaceBefore(active.workspaceId, move.anchor)).catch((error) => {
            setNotice({ tone: 'error', text: t('workspace.reorderError', { message: errorMessage(error) }) });
          });
        } catch (error) {
          setNotice({ tone: 'error', text: t('workspace.reorderError', { message: errorMessage(error) }) });
        }
      };
      const handleDrop = (workspaceId, targetGroupId) => {
        const active = dragState;
        setDragState(null);
        setDropTarget(null);
        if (!active || active.workspaceId !== workspaceId) return;
        handleAssign(active.sessionId, workspaceId, targetGroupId);
      };
      const isDraggingWorkspace = (workspaceId) => dragState !== null && dragState.workspaceId === workspaceId;
      const dropProps = (workspaceId, targetKey, targetGroupId) => {
        if (!isDraggingWorkspace(workspaceId)) return {};
        return {
          onDragOver: (event) => {
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
            if (dropTarget !== targetKey) setDropTarget(targetKey);
          },
          onDragLeave: (event) => {
            if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
            if (dropTarget === targetKey) setDropTarget(null);
          },
          onDrop: (event) => {
            event.preventDefault();
            event.stopPropagation();
            handleDrop(workspaceId, targetGroupId);
          },
        };
      };

      const renderSessionEntry = (summary, workspaceId, groupId, canAssign) => {
        const title = summary.blank ? t('session.new') : ((summary.title || '').trim() || t('session.untitled'));
        const archived = archivedSet.has(summary.id);
        const assignedGroupId = canAssign ? groupId : null;
        const chooserOpen = assigning === summary.id;
        const node = h(SessionRow, {
          summary,
          displayTitle: title,
          isCurrent: currentId === summary.id,
          isArchived: archived,
          isPinned: pinnedIds.includes(summary.id),
          isGrouped: canAssign && assignedGroupId !== null,
          status: statuses ? statuses.get(summary.id) : undefined,
          t, now,
          assigning: chooserOpen,
          busy: busySessions.has(summary.id),
          dragging: dragState !== null && dragState.sessionId === summary.id,
          onOpen: () => { handleOpen(summary.id); },
          onArchivedOpen: () => { setNotice({ tone: 'info', text: t('session.archivedNotOpenable') }); },
          onUnarchive: () => { void handleUnarchive(summary.id); },
          onAssignToggle: canAssign
            ? () => {
              if (assigning !== summary.id) {
                assignOriginRef.current = { element: activeElement(), sessionId: summary.id };
              }
              editorOriginRef.current = null;
              confirmOriginRef.current = null;
              setEditor(null);
              setConfirmDelete(null);
              setAssigning((current) => current === summary.id ? null : summary.id);
            }
            : undefined,
          onDragStart: canAssign ? (event) => { handleDragStart(event, summary.id, workspaceId); } : undefined,
          onDragEnd: canAssign ? handleDragEnd : undefined,
          useContextMenu,
          renderFactorySlot,
        });
        if (!chooserOpen || !canAssign) return h(React.Fragment, { key: summary.id }, node);
        return h(React.Fragment, { key: summary.id },
          node,
          h(AssignChooser, {
            groups: getGroups(data, workspaceId),
            currentGroupId: assignedGroupId,
            t,
            onPick: (targetGroupId) => { handleAssign(summary.id, workspaceId, targetGroupId); },
            onCreateAndAssign: (name) => handleCreateAndAssign(summary.id, workspaceId, name),
            onClose: () => { setAssigning(null); },
          })
        );
      };

      const renderGroup = (workspaceId, group, isUngrouped, sessions) => {
        const nodeKey = isUngrouped ? UNGROUPED_KEY : group.id;
        const targetKey = workspaceId + '::' + nodeKey;
        const expanded = searchActive ? true : (isUngrouped
          ? data.collapsedUngrouped[workspaceId] !== true
          : group.collapsed !== true);
        const targetActive = dropTarget === targetKey && isDraggingWorkspace(workspaceId);
        const title = isUngrouped ? t('group.ungrouped') : group.name;
        const canManage = !isUngrouped && !searchActive;
        const editing = editor !== null && editor.type === 'rename' && !searchActive
          && editor.workspaceId === workspaceId && editor.groupId === nodeKey;
        const confirming = confirmDelete !== null && !searchActive
          && confirmDelete.workspaceId === workspaceId && confirmDelete.groupId === nodeKey;
        const classes = ['dsg-group'];
        if (isUngrouped) classes.push('is-ungrouped');
        if (targetActive) classes.push('is-drop-target');
        return h('div', {
          key: nodeKey,
          className: classes.join(' '),
          'data-group-id': nodeKey,
          ...dropProps(workspaceId, targetKey, isUngrouped ? null : group.id),
        },
        h('div', { key: 'header', className: 'dsg-group-header' },
          h('button', {
            type: 'button',
            className: 'dsg-group-toggle',
            'aria-expanded': expanded,
            onClick: () => {
              if (searchActive) return;
              if (isUngrouped) toggleUngrouped(workspaceId);
              else setData((previous) => toggleGroupCollapsed(previous, workspaceId, nodeKey));
            },
          },
          h('span', { className: 'dsg-chevron' + (expanded ? ' is-open' : ''), 'aria-hidden': 'true' }, h(IconChevron, { size: 12 })),
          h('span', { className: 'dsg-group-name' }, title),
          h('span', { className: 'dsg-group-count' }, String(sessions.length))),
          canManage
            ? h('span', { className: 'dsg-group-actions' },
              h('button', {
                type: 'button',
                className: 'dsg-icon-button',
                title: t('group.rename'),
                'aria-label': t('group.rename'),
                onClick: () => { openRenameEditor(workspaceId, nodeKey); },
              }, h(IconEdit, { size: 13 })),
              h('button', {
                type: 'button',
                className: 'dsg-icon-button',
                title: t('group.delete'),
                'aria-label': t('group.delete'),
                onClick: () => {
                  confirmOriginRef.current = { element: activeElement(), workspaceId };
                  assignOriginRef.current = null;
                  editorOriginRef.current = null;
                  setConfirmDelete({ workspaceId, groupId: nodeKey });
                  setEditor(null);
                  setAssigning(null);
                },
              }, h(IconTrash, { size: 13 })))
            : null),
        confirming
          ? h('div', { className: 'dsg-confirm', role: 'group', 'aria-label': t('group.deleteConfirm', { name: title }) },
            h('div', { className: 'dsg-confirm-text' }, t('group.deleteConfirm', { name: title })),
            h('div', { className: 'dsg-confirm-actions' },
              h('button', { type: 'button', className: 'dsg-small-button', autoFocus: true, onClick: () => { setConfirmDelete(null); } }, t('cancel')),
              h('button', { type: 'button', className: 'dsg-small-button is-danger', onClick: () => { deleteGroupNow(workspaceId, nodeKey); } }, t('delete'))))
          : null,
        editing
          ? h(GroupNameForm, {
            key: 'rename:' + workspaceId + ':' + nodeKey,
            initial: title,
            placeholder: t('group.namePlaceholder'),
            submitLabel: t('save'),
            onSubmit: (name) => submitRenameGroup(workspaceId, nodeKey, name),
            onCancel: () => { setEditor(null); },
            t,
          })
          : null,
        expanded && sessions.length > 0
          ? h('div', { key: 'body', className: 'dsg-group-body' },
            sessions.map((summary) => renderSessionEntry(summary, workspaceId, isUngrouped ? null : group.id, true)))
          : null);
      };

      const renderWorkspace = (model) => {
        const workspaceId = model.workspaceId;
        const expanded = searchActive ? true : data.collapsedWorkspaces[workspaceId] !== true;
        const targetKey = workspaceId + '::@workspace';
        const targetActive = dropTarget === targetKey && isDraggingWorkspace(workspaceId);
        const creating = editor !== null && editor.type === 'new' && editor.workspaceId === workspaceId && !searchActive;
        const workspaceMenuTarget = { kind: 'sessionGroupsWorkspace', value: { workspaceId, displayTitle: model.title } };
        const workspaceMenuTrigger = workspaceMenuBindings
          ? workspaceMenuBindings.getTriggerProps(workspaceMenuTarget, { tabIndex: -1 }, 'dsg-workspace:' + workspaceId)
          : {};
        const groupsToRender = searchActive ? model.groups.filter((group) => group.sessions.length > 0) : model.groups;
        const reorderEnabled = typeof insertWorkspaceBefore === 'function';
        const reorderProps = reorderEnabled ? {
          draggable: true,
          onDragStart: (event) => { handleWorkspaceDragStart(event, workspaceId); },
          onDragEnd: handleWorkspaceDragEnd,
        } : {};
        const children = [];
        children.push(h('div', {
          key: 'header',
          className: 'dsg-workspace' + (targetActive ? ' is-drop-target' : ''),
          ...reorderProps,
          ...workspaceMenuTrigger,
          ...dropProps(workspaceId, targetKey, null),
        },
        h('button', {
          type: 'button',
          className: 'dsg-workspace-toggle',
          'aria-expanded': expanded,
          title: model.path || undefined,
          onClick: () => { if (!searchActive) toggleWorkspace(workspaceId); },
        },
        h('span', { className: 'dsg-workspace-icon' + (model.containsCurrent ? ' is-active' : ''), 'aria-hidden': 'true' }, h(IconFolder, { size: 16 })),
        h('span', { className: 'dsg-workspace-title' }, model.title),
        h('span', { className: 'dsg-workspace-count' }, String(model.total))),
        h('span', { className: 'dsg-workspace-actions' },
          h('button', {
            type: 'button',
            className: 'dsg-icon-button',
            title: t('workspace.newSession'),
            'aria-label': t('workspace.newSessionAria', { name: model.title }),
            onClick: (event) => { event.stopPropagation(); handleNewSession(workspaceId); },
          }, h(IconChatAdd, { size: 15 })),
          !searchActive
            ? h('button', {
              type: 'button',
              className: 'dsg-icon-button',
              title: t('group.new'),
              'aria-label': t('group.new'),
              onClick: (event) => { event.stopPropagation(); openNewGroupEditor(workspaceId); },
            }, h(IconFolderPlus, { size: 15 }))
            : null)));
        if (workspaceDelete !== null && workspaceDelete.workspaceId === workspaceId) {
          children.push(h('div', {
            key: 'workspace-delete-confirm',
            className: 'dsg-confirm dsg-workspace-delete-confirm',
            role: 'alertdialog',
            'aria-label': t('workspace.menuDelete'),
          },
          h('div', { className: 'dsg-confirm-text' }, t('workspace.deleteConfirm', { name: workspaceDelete.displayTitle })),
          deletingWorkspace
            ? h('div', { className: 'dsg-confirm-text', role: 'status' }, t('workspace.deleting'))
            : null,
          h('div', { className: 'dsg-confirm-actions' },
            h('button', {
              type: 'button',
              className: 'dsg-small-button',
              autoFocus: true,
              disabled: deletingWorkspace,
              onClick: cancelWorkspaceDelete,
            }, t('cancel')),
            h('button', {
              type: 'button',
              className: 'dsg-small-button is-danger',
              disabled: deletingWorkspace,
              onClick: () => { void confirmWorkspaceDelete(); },
            }, t('delete')))));
        }
        if (expanded) {
          if (creating) {
            children.push(h(GroupNameForm, {
              key: 'new:' + workspaceId,
              placeholder: t('group.namePlaceholder'),
              submitLabel: t('create'),
              onSubmit: (name) => submitNewGroup(workspaceId, name),
              onCancel: () => { setEditor(null); },
              t,
            }));
          }
          if (!searchActive && model.total === 0) {
            children.push(h('div', { key: 'empty', className: 'dsg-workspace-empty' }, t('workspace.noSessions')));
          }
          for (const group of groupsToRender) {
            children.push(renderGroup(workspaceId, group, false, group.sessions));
          }
          if (model.ungrouped.length > 0) {
            children.push(renderGroup(workspaceId, null, true, model.ungrouped));
          }
        }
        const sectionClasses = ['dsg-workspace-section'];
        if (workspaceReorder !== null && workspaceReorder.workspaceId === workspaceId) sectionClasses.push('is-workspace-dragging');
        if (workspaceReorder !== null && workspaceReorder.over !== null && workspaceReorder.over.id === workspaceId) {
          sectionClasses.push('is-workspace-drop-' + workspaceReorder.over.half);
        }
        const sectionReorderProps = reorderEnabled && workspaceReorder !== null ? {
          onDragOver: (event) => { handleWorkspaceDragOver(event, workspaceId); },
          onDragLeave: (event) => {
            if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
            setWorkspaceReorder((previous) => previous !== null && previous.over !== null && previous.over.id === workspaceId
              ? { ...previous, over: null } : previous);
          },
          onDrop: (event) => { handleWorkspaceDrop(event, workspaceId); },
        } : {};
        return h('section', {
          key: workspaceId,
          className: sectionClasses.join(' '),
          'data-workspace-id': workspaceId,
          ...sectionReorderProps,
        }, ...children);
      };

      const renderStray = () => {
        if (straySessions.length === 0) return null;
        const expanded = searchActive ? true : data.collapsedWorkspaces[STRAY_KEY] !== true;
        const containsCurrent = currentId !== undefined && !workspaceSnapshot.items.some((workspace) => workspace.sessionIds.includes(currentId));
        const children = [
          h('div', { key: 'header', className: 'dsg-workspace' },
            h('button', {
              type: 'button',
              className: 'dsg-workspace-toggle',
              'aria-expanded': expanded,
              onClick: () => { if (!searchActive) toggleWorkspace(STRAY_KEY); },
            },
            h('span', { className: 'dsg-workspace-icon' + (containsCurrent ? ' is-active' : ''), 'aria-hidden': 'true' }, h(IconInbox, { size: 16 })),
            h('span', { className: 'dsg-workspace-title' }, t('workspace.other')),
            h('span', { className: 'dsg-workspace-count' }, String(straySessions.length)))),
        ];
        if (expanded) {
          children.push(h('div', { key: 'body', className: 'dsg-group-body' },
            straySessions.map((summary) => renderSessionEntry(summary, STRAY_KEY, null, false))));
        }
        return h('section', { key: STRAY_KEY, className: 'dsg-workspace-section', 'data-workspace-id': STRAY_KEY }, ...children);
      };

      const style = h('style', { key: 'dsg-styles' }, CSS);
      if (!wide) {
        return h('div', { className: 'dsg-root dsg-rail-root', ref: rootRef },
          style,
          h('div', { className: 'dsg-rail' },
            h('button', {
              type: 'button',
              className: 'dsg-rail-button',
              ref: searchButtonRef,
              title: t('search.sessions'),
              'aria-label': t('search.sessions'),
              onClick: () => { openSearch(); expandSidebar(); },
            }, h(IconSearch, { size: 18 })),
            h('button', {
              type: 'button',
              className: 'dsg-rail-button',
              title: adding ? t('workspace.adding') : t('workspace.add'),
              'aria-label': t('workspace.add'),
              'aria-busy': adding ? 'true' : undefined,
              disabled: adding,
              onClick: () => { void handleAddWorkspace(); },
            }, h(IconPlus, { size: 18 }))));
      }

      const banners = [];
      if (storageError) {
        banners.push(h('div', { key: 'storage-error', className: 'dsg-banner is-error', role: 'alert' },
          h('span', { className: 'dsg-banner-text' }, t(storageError === 'read' ? 'storage.readError' : 'storage.writeError'))));
      }
      if (notice) {
        banners.push(h('div', {
          key: 'notice',
          className: 'dsg-banner' + (notice.tone === 'error' ? ' is-error' : notice.tone === 'success' ? ' is-success' : ''),
          role: notice.tone === 'error' ? 'alert' : 'status',
        },
        h('span', { className: 'dsg-banner-text' }, notice.text),
        h('button', {
          type: 'button',
          className: 'dsg-banner-dismiss',
          'aria-label': t('close'),
          onClick: () => { setNotice(null); },
        }, h(IconClose, { size: 12 }))));
      }

      let listContent;
      if (!ready) {
        listContent = h('div', { className: 'dsg-loading', role: 'status' }, t('loading'));
      } else if (searchActive && totalShown === 0) {
        listContent = h('div', { className: 'dsg-empty', role: 'status' },
          h(IconSearch, { size: 22 }), h('span', null, t('search.noResults')));
      } else if (models.length === 0 && straySessions.length === 0) {
        listContent = h('div', { className: 'dsg-empty', role: 'status' },
          h(IconInbox, { size: 22 }), h('span', null, t('workspace.none')));
      } else {
        const rendered = [];
        for (const model of models) {
          if (searchActive && model.total === 0) continue;
          rendered.push(renderWorkspace(model));
        }
        const stray = renderStray();
        if (stray) rendered.push(stray);
        listContent = h('div', { className: 'dsg-list' }, ...rendered);
      }

      return h('div', { className: 'dsg-root', ref: rootRef },
        style,
        h('div', { key: 'header', className: 'dsg-header', 'data-sidebar-workspace-header': '' },
          searchOpen
            ? h('div', { className: 'dsg-search' },
              h(IconSearch, { size: 13 }),
              h('input', {
                ref: searchRef,
                className: 'dsg-search-input',
                type: 'text',
                value: query,
                maxLength: 120,
                placeholder: t('search.placeholder'),
                'aria-label': t('search.sessions'),
                onChange: (event) => { setQuery(event.target.value); },
                onKeyDown: (event) => {
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    event.stopPropagation();
                    closeSearch();
                  }
                },
              }),
              h('button', {
                type: 'button',
                className: 'dsg-icon-button',
                title: t('search.close'),
                'aria-label': t('search.close'),
                onClick: () => { closeSearch(); },
              }, h(IconClose, { size: 13 })))
            : h(React.Fragment, null,
              h('span', { className: 'dsg-title' }, t('title')),
              h('button', {
                type: 'button',
                className: 'dsg-icon-button',
                ref: searchButtonRef,
                title: t('search.sessions'),
                'aria-label': t('search.sessions'),
                onClick: () => { openSearch(); },
              }, h(IconSearch, { size: 14 })),
              h('button', {
                type: 'button',
                className: 'dsg-icon-button',
                title: adding ? t('workspace.adding') : t('workspace.add'),
                'aria-label': t('workspace.add'),
                'aria-busy': adding ? 'true' : undefined,
                disabled: adding,
                onClick: () => { void handleAddWorkspace(); },
              }, h(IconPlus, { size: 15 })))),
        ...banners,
        h('div', {
          key: 'list-area',
          ref: bindScrollerRef,
          className: 'dsg-list-area',
          'data-sidebar-list-area': '',
          'aria-label': t('title'),
        }, listContent),
        archivedCount > 0
          ? h('div', { key: 'footer', className: 'dsg-footer' },
            h('button', {
              type: 'button',
              className: 'dsg-footer-button',
              onClick: () => { setData((previous) => setShowArchived(previous, !previous.showArchived)); },
            }, data.showArchived ? t('archive.hide') : t('archive.show', { n: archivedCount })))
          : null);
    }

    const inject = ['slots', 'locale', 'uiWorkspace', 'workspaces', 'contextMenus', 'layout', 'sidebarRight'];

    function apply(ctx) {
      const locale = ctx.get('locale');
      ctx.effect(() => locale.register(NS, { zh, en }), 'session-groups: dictionaries');
      let alive = true;
      ctx.effect(() => () => { alive = false; }, 'session-groups: lifetime');
      const ui = ctx.get('uiWorkspace');
      const workspaces = ctx.get('workspaces');
      const layout = ctx.get('layout');
      const sidebarRight = ctx.get('sidebarRight');
      let workspaceActionHandler = null;
      let forkNoticeHandler = null;
      const menuText = typeof locale.bind === 'function'
        ? locale.bind(NS)
        : (key) => zh[key] || en[key] || key;
      // The sidebar's native fork item resolves a child and leaves the main
      // view where it was, with no success cue; the chat footer's fork already
      // opens its child. Make the sidebar gesture do the same, and surface the
      // otherwise silent "no completed turn" refusal in our visible banner.
      if (typeof ui.forkSession === 'function') {
        ctx.effect(() => {
          const originalFork = ui.forkSession;
          const previousOwn = Object.getOwnPropertyDescriptor(ui, 'forkSession') || null;
          const openForkedSession = async function (...args) {
            let childId;
            try {
              childId = await originalFork.apply(this, args);
            } catch (error) {
              const notice = forkErrorNotice(error, menuText);
              if (notice !== null && typeof forkNoticeHandler === 'function') forkNoticeHandler(notice);
              throw error;
            }
            try {
              ui.openSession(childId);
            } catch (error) {
              // The branch exists and remains listed even if navigation refused.
            }
            return childId;
          };
          ui.forkSession = openForkedSession;
          return () => {
            if (ui.forkSession === openForkedSession) {
              if (previousOwn !== null) Object.defineProperty(ui, 'forkSession', previousOwn);
              else delete ui.forkSession;
            }
          };
        }, 'session-groups: fork opens the new branch and reports refusals');
      }
      // Our custom workspace headers need their own right-click target: the
      // shipped workspace contributions route to a dialog owned by the shipped
      // browser, which this plugin shadows. Keep the destructive action local
      // and use the public workspaces service after an explicit confirmation.
      if (ctx.contextMenus && typeof ctx.contextMenus.register === 'function'
        && typeof workspaces.delete === 'function') {
        ctx.effect(() => ctx.contextMenus.register({
          id: 'sessionGroups.workspaceActions',
          target: 'sessionGroupsWorkspace',
          order: 100,
          resolve: (target) => {
            if (!target || typeof target.workspaceId !== 'string' || typeof target.displayTitle !== 'string') return [];
            return [{
              id: 'delete',
              label: menuText('workspace.menuDelete'),
              icon: { key: 'workspace.delete' },
              danger: true,
              run: () => {
                if (typeof workspaceActionHandler === 'function') {
                  workspaceActionHandler({ action: 'delete', workspaceId: target.workspaceId, displayTitle: target.displayTitle });
                }
              },
            }];
          },
        }), 'session-groups: workspace delete menu');
      }
      // The normal right sidebar is a pushing grid track. Because this layout
      // leaves the active transcript anchored left, a narrow enough sidebar can
      // open into that unused right-hand space as an overlay instead. Fall
      // back to the shipped push behavior whenever the transcript would be
      // covered, the sidebar is fullscreen, or either surface is unavailable.
      ctx.effect(() => {
        if (typeof document === 'undefined' || layout === undefined
          || typeof layout.openRightbar !== 'function') return undefined;
        const originalOpen = layout.openRightbar;
        const previousOwn = Object.getOwnPropertyDescriptor(layout, 'openRightbar') || null;
        let forcedOverlay = false;
        let frameRequest = null;
        let verifyRequest = null;
        let verifyDeadline = 0;
        let resizeObserver = null;
        const stopWatching = () => {
          if (resizeObserver !== null) {
            resizeObserver.disconnect();
            resizeObserver = null;
          }
          if (frameRequest !== null) {
            globalThis.cancelAnimationFrame(frameRequest);
            frameRequest = null;
          }
          if (verifyRequest !== null) {
            globalThis.cancelAnimationFrame(verifyRequest);
            verifyRequest = null;
          }
          verifyDeadline = 0;
        };
        const visiblePanel = () => {
          for (const panel of document.querySelectorAll('[data-sidebar-right-panel="push"][data-sidebar-right-open]')) {
            if (panel.closest('[hidden]') === null) return panel;
          }
          return null;
        };
        const measure = (panel) => {
          const frame = panel.closest('[data-rightbar-col]')?.parentElement;
          const column = document.querySelector('[data-conversation-variant="main"] [data-chat-flow]');
          if (!frame || !column) return null;
          const frameRect = frame.getBoundingClientRect();
          const columnRect = column.getBoundingClientRect();
          if (!(frameRect.width > 0) || !(columnRect.width > 0)) return null;
          const declared = Number.parseFloat(panel.style.getPropertyValue('--dsh-sidebar-right-panel-width'));
          const panelWidth = Number.isFinite(declared) && declared > 0 ? declared : panel.getBoundingClientRect().width;
          if (!(panelWidth > 0)) return null;
          return {
            frameRight: frameRect.right,
            panelWidth,
            columnRight: columnRect.right,
          };
        };
        const conversationMounted = () => document.querySelector(
          '[data-conversation-content][data-conversation-variant="main"]',
        ) !== null;
        const revertToNative = () => {
          if (!forcedOverlay) return;
          forcedOverlay = false;
          stopWatching();
          originalOpen.call(layout, true, false);
        };
        const watchOverlay = (panel) => {
          stopWatching();
          if (typeof globalThis.ResizeObserver !== 'function') return;
          const column = document.querySelector('[data-conversation-variant="main"] [data-chat-flow]');
          resizeObserver = new globalThis.ResizeObserver(() => {
            if (!forcedOverlay || frameRequest !== null) return;
            frameRequest = globalThis.requestAnimationFrame(() => {
              frameRequest = null;
              if (!forcedOverlay) return;
              if (typeof sidebarRight?.isFullscreen === 'function' && sidebarRight.isFullscreen()) return;
              const current = visiblePanel();
              if (!current) return;
              const geometry = measure(current);
              if (geometry === null) {
                verifyOverlay(current);
                return;
              }
              if (rightbarOverlayFits(geometry.frameRight, geometry.panelWidth, geometry.columnRight)) return;
              forcedOverlay = false;
              stopWatching();
              originalOpen.call(layout, true, false);
            });
          });
          resizeObserver.observe(panel);
          if (column) resizeObserver.observe(column);
        };
        /**
         * Switching Sessions replaces the conversation DOM. The rightbar's
         * presentation effect can run before the new chat-flow exists, so a
         * single synchronous measurement is not enough: keep the optimistic
         * overlay until the next real geometry is available, then either keep
         * it or restore the native push if it would cover the transcript.
         */
        const verifyOverlay = (panel) => {
          if (verifyRequest !== null) {
            globalThis.cancelAnimationFrame(verifyRequest);
            verifyRequest = null;
          }
          verifyDeadline = Date.now() + 15000;
          const check = () => {
            verifyRequest = null;
            if (!forcedOverlay) return;
            const current = visiblePanel();
            if (!current) {
              forcedOverlay = false;
              stopWatching();
              return;
            }
            if (!conversationMounted()) {
              revertToNative();
              return;
            }
            const frame = current.closest('[data-rightbar-col]')?.parentElement;
            if (!frame || !frame.hasAttribute('data-rightbar-collapsed')) {
              if (Date.now() < verifyDeadline) {
                verifyRequest = globalThis.requestAnimationFrame(check);
                return;
              }
              revertToNative();
              return;
            }
            const geometry = measure(current);
            if (geometry === null) {
              if (Date.now() < verifyDeadline) {
                verifyRequest = globalThis.requestAnimationFrame(check);
                return;
              }
              revertToNative();
              return;
            }
            if (rightbarOverlayFits(geometry.frameRight, geometry.panelWidth, geometry.columnRight)) {
              watchOverlay(current);
              return;
            }
            revertToNative();
          };
          verifyRequest = globalThis.requestAnimationFrame(check);
        };
        const openRightbar = function (track, fullscreen) {
          if (track && !fullscreen) {
            const panel = visiblePanel();
            const frame = panel?.closest('[data-rightbar-col]')?.parentElement;
            if (panel && frame) {
              if (frame.hasAttribute('data-rightbar-collapsed')) {
                const geometry = measure(panel);
                if (geometry !== null && rightbarOverlayFits(geometry.frameRight, geometry.panelWidth, geometry.columnRight)) {
                  forcedOverlay = true;
                  originalOpen.call(this, false, false);
                  watchOverlay(panel);
                  return;
                }
                if (geometry === null && conversationMounted()) {
                  // The new session's transcript is still mounting. Show the
                  // overlay now and verify the real column geometry next frame.
                  forcedOverlay = true;
                  originalOpen.call(this, false, false);
                  verifyOverlay(panel);
                  return;
                }
              } else if (conversationMounted()) {
                // A previous session may have fallen back to the native push.
                // Try the full-width overlay briefly and measure the reflowed
                // column; revert on the next frame when it would overlap.
                forcedOverlay = true;
                originalOpen.call(this, false, false);
                verifyOverlay(panel);
                return;
              }
            }
          }
          forcedOverlay = false;
          stopWatching();
          originalOpen.call(this, track, fullscreen);
        };
        layout.openRightbar = openRightbar;
        return () => {
          stopWatching();
          if (forcedOverlay && typeof sidebarRight?.isExpanded === 'function'
            && sidebarRight.isExpanded() && !sidebarRight.isFullscreen()) {
            forcedOverlay = false;
            originalOpen.call(layout, true, false);
          }
          if (layout.openRightbar === openRightbar) {
            if (previousOwn !== null) Object.defineProperty(layout, 'openRightbar', previousOwn);
            else delete layout.openRightbar;
          }
        };
      }, 'session-groups: adaptive rightbar overlay');
      const actions = {
        openSession(sessionId) {
          ui.openSession(sessionId);
        },
        startSession(workspaceId) {
          ui.startSession(workspaceId);
        },
        async unarchiveSession(sessionId) {
          await ui.unarchiveSession(sessionId);
        },
        async insertWorkspaceBefore(workspaceId, beforeWorkspaceId) {
          await workspaces.insertBefore(workspaceId, beforeWorkspaceId);
        },
        async deleteWorkspace(workspaceId) {
          await workspaces.delete(workspaceId);
        },
        subscribeWorkspaceActions(handler) {
          workspaceActionHandler = handler;
          return () => { if (workspaceActionHandler === handler) workspaceActionHandler = null; };
        },
        subscribeForkNotice(handler) {
          forkNoticeHandler = handler;
          return () => { if (forkNoticeHandler === handler) forkNoticeHandler = null; };
        },
        async addWorkspace() {
          const path = await ui.pickDirectory();
          if (path === null || path === undefined || !alive) return null;
          const created = await workspaces.create({ path });
          if (!alive) return null;
          ui.startSession(created.workspaceId);
          return { workspaceId: created.workspaceId, title: created.title };
        },
      };
      ctx.slots.inject('sidebar.workspaces', () => ctx.slots.register({
        name: 'sidebar.workspaces',
        priority: -1,
        locale: NS,
        inject: () => actions,
      }, SessionGroupsBrowser));
    }

    return {
      inject,
      apply,
      __test: {
        STORAGE_KEY, MAX_NAME, STRAY_KEY, UNGROUPED_KEY, zh, en,
        emptyData, normalizeData, addGroup, renameGroup, removeGroup, assignSession,
        toggleGroupCollapsed, setWorkspaceCollapsed, setUngroupedCollapsed, setShowArchived,
        runningStates, completedSessionIds, revealCompletedSessions,
        forkErrorNotice,
        findCurrentSessionId, partitionGroupedSessions, computeStraySessions, workspaceReorderAnchor,
        rightbarOverlayFits, relativeLabel,
      },
    };
  },
});
