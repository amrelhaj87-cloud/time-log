import {
  APP_URL,
  APP_URL_PATTERN,
  DEFAULT_TOOLTIP,
  POPUP_WINDOW_SIZE,
  parsePomodoroBadgeFromTitle,
  pickPreferredAppTab
} from './badge.js';

const MENU_OPEN_POPUP = 'timelog-open-popup';
const MENU_OPEN_TAB = 'timelog-open-tab';

async function focusTabAndWindow(tab) {
  if (!tab?.id) return;
  await chrome.tabs.update(tab.id, { active: true });
  if (tab.windowId === undefined) return;
  const win = await chrome.windows.get(tab.windowId);
  const updateInfo = { focused: true };
  if (win.state === 'minimized') {
    updateInfo.state = 'normal';
  }
  await chrome.windows.update(tab.windowId, updateInfo);
}

async function openCompactPopup() {
  await chrome.windows.create({
    url: APP_URL,
    type: 'popup',
    width: POPUP_WINDOW_SIZE.width,
    height: POPUP_WINDOW_SIZE.height,
    focused: true
  });
}

async function findTabByWindowType(tabs, targetType) {
  for (const tab of tabs) {
    if (tab.windowId === undefined) continue;
    try {
      const win = await chrome.windows.get(tab.windowId);
      if (win.type === targetType) return tab;
    } catch {
      // Ignore closed/inaccessible window
    }
  }
  return null;
}

async function handleActionClick() {
  const tabs = await chrome.tabs.query({ url: APP_URL_PATTERN });
  const preferred = pickPreferredAppTab(tabs);
  if (preferred) {
    await focusTabAndWindow(preferred);
    return;
  }
  await openCompactPopup();
}

async function syncBadgeFromOpenTabs() {
  try {
    const tabs = await chrome.tabs.query({ url: APP_URL_PATTERN });
    let nextBadge = { text: '', color: '#6366F1', tooltip: DEFAULT_TOOLTIP };

    for (const tab of tabs) {
      const parsed = parsePomodoroBadgeFromTitle(tab.title);
      if (parsed.text) {
        nextBadge = parsed;
        break;
      }
    }

    await chrome.action.setBadgeText({ text: nextBadge.text });
    await chrome.action.setBadgeBackgroundColor({ color: nextBadge.color });
    try {
      await chrome.action.setBadgeTextColor({ color: '#FFFFFF' });
    } catch {
      // Older Chromium builds may not support setBadgeTextColor
    }
    await chrome.action.setTitle({ title: nextBadge.tooltip });
  } catch {
    // Ignore transient query errors during startup/tab teardown
  }
}

function registerContextMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_OPEN_POPUP,
      title: '🪟 فتح في نافذة مصغّرة (Compact Window)',
      contexts: ['action']
    });
    chrome.contextMenus.create({
      id: MENU_OPEN_TAB,
      title: '🌐 فتح في تبويب كامل (Full Tab)',
      contexts: ['action']
    });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  registerContextMenus();
  syncBadgeFromOpenTabs();
});

chrome.runtime.onStartup.addListener(() => {
  syncBadgeFromOpenTabs();
});

chrome.action.onClicked.addListener(() => {
  handleActionClick();
});

chrome.contextMenus.onClicked.addListener(async (info) => {
  const tabs = await chrome.tabs.query({ url: APP_URL_PATTERN });
  if (info.menuItemId === MENU_OPEN_POPUP) {
    const existingPopupTab = await findTabByWindowType(tabs, 'popup');
    if (existingPopupTab) {
      await focusTabAndWindow(existingPopupTab);
    } else {
      await openCompactPopup();
    }
  } else if (info.menuItemId === MENU_OPEN_TAB) {
    const existingNormalTab = await findTabByWindowType(tabs, 'normal');
    if (existingNormalTab) {
      await focusTabAndWindow(existingNormalTab);
    } else {
      await chrome.tabs.create({ url: APP_URL, active: true });
    }
  }
});

chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
  if (changeInfo.title !== undefined || changeInfo.status === 'complete' || tab?.url?.startsWith(APP_URL)) {
    syncBadgeFromOpenTabs();
  }
});

chrome.tabs.onRemoved.addListener(() => {
  syncBadgeFromOpenTabs();
});
