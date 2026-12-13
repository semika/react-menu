// Per-browser-session chat state, kept in sessionStorage:
// survives page reloads, cleared when the tab is closed, separate per tab.
//
// The stored session belongs to one owner (merchant + user). If a different
// owner uses the chat in the same tab, claimChatSession() discards the old one
// so a conversation never carries over between users or tenants.

import { generateUuid } from '../../lib/uuid';

const SESSION_ID_KEY = 'chat.sessionId';
const MESSAGES_KEY = 'chat.messages';
const OWNER_KEY = 'chat.owner';

function read(key) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null; // storage disabled (e.g. some private modes)
  }
}

function write(key, value) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // storage disabled or full: the chat still works for this page load
  }
}

function remove(key) {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // storage disabled: nothing to remove
  }
}

/**
 * Makes `owner` (e.g. "<merchantId>:<userId>") the owner of the stored chat.
 * If it was stored for someone else, the old session id and messages are discarded.
 */
export function claimChatSession(owner) {
  if (read(OWNER_KEY) === owner) return;
  remove(SESSION_ID_KEY);
  remove(MESSAGES_KEY);
  write(OWNER_KEY, owner);
}

/** Existing session id for this browser session, or null if the chat was never opened. */
export function getChatSessionId() {
  return read(SESSION_ID_KEY);
}

/** Returns this browser session's chat id, creating it on first call. */
export function getOrCreateChatSessionId() {
  let id = read(SESSION_ID_KEY);
  if (!id) {
    id = generateUuid();
    write(SESSION_ID_KEY, id);
  }
  return id;
}

/** Replaces the session id with a new one and clears the saved messages. */
export function startNewChatSession() {
  const id = generateUuid();
  write(SESSION_ID_KEY, id);
  remove(MESSAGES_KEY);
  return id;
}

/** Saved messages for this browser session, or null if there are none. */
export function loadChatMessages() {
  try {
    const messages = JSON.parse(read(MESSAGES_KEY));
    return Array.isArray(messages) && messages.length ? messages : null;
  } catch {
    return null;
  }
}

export function saveChatMessages(messages) {
  write(MESSAGES_KEY, JSON.stringify(messages));
}
