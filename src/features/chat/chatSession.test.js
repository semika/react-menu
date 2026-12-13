import {
  claimChatSession,
  getChatSessionId,
  getOrCreateChatSessionId,
  loadChatMessages,
  saveChatMessages,
  startNewChatSession,
} from './chatSession';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

beforeEach(() => sessionStorage.clear());

test('no session id exists until one is created', () => {
  expect(getChatSessionId()).toBeNull();
});

test('creates a UUID once and reuses it', () => {
  const id = getOrCreateChatSessionId();
  expect(id).toMatch(UUID_V4);
  expect(getOrCreateChatSessionId()).toBe(id);
  expect(getChatSessionId()).toBe(id);
});

test('falls back to getRandomValues when randomUUID is unavailable', () => {
  const original = crypto.randomUUID;
  Object.defineProperty(crypto, 'randomUUID', { value: undefined, configurable: true });
  try {
    expect(getOrCreateChatSessionId()).toMatch(UUID_V4);
  } finally {
    Object.defineProperty(crypto, 'randomUUID', { value: original, configurable: true });
  }
});

test('saves and loads messages', () => {
  expect(loadChatMessages()).toBeNull();
  const messages = [{ id: 0, sender: 'agent', text: 'hi' }];
  saveChatMessages(messages);
  expect(loadChatMessages()).toEqual(messages);
});

test('ignores corrupted saved messages', () => {
  sessionStorage.setItem('chat.messages', '{not json');
  expect(loadChatMessages()).toBeNull();
});

test('startNewChatSession replaces the id and clears saved messages', () => {
  const oldId = getOrCreateChatSessionId();
  saveChatMessages([{ id: 0, sender: 'agent', text: 'hi' }]);

  const newId = startNewChatSession();

  expect(newId).toMatch(UUID_V4);
  expect(newId).not.toBe(oldId);
  expect(getChatSessionId()).toBe(newId);
  expect(loadChatMessages()).toBeNull();
});

test('claimChatSession keeps the chat for the same owner and clears it for a different one', () => {
  claimChatSession('merchant-a:user-a');
  const id = getOrCreateChatSessionId();
  saveChatMessages([{ id: 0, sender: 'agent', text: 'hi' }]);

  claimChatSession('merchant-a:user-a');
  expect(getChatSessionId()).toBe(id);
  expect(loadChatMessages()).not.toBeNull();

  claimChatSession('merchant-b:user-b');
  expect(getChatSessionId()).toBeNull();
  expect(loadChatMessages()).toBeNull();
});
