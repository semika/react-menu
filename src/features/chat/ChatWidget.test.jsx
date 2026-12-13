import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import ChatWidget from './ChatWidget';
import { sendChatMessage } from './chatApi';
import { getChatSessionId } from './chatSession';
import { AuthProvider } from '../auth/AuthContext';

jest.mock('./chatApi');

const TEST_USER = { userId: 'user-a', merchantId: '11111111-1111-4111-8111-111111111111' };
const OTHER_TENANT_USER = { userId: 'user-b', merchantId: '22222222-2222-4222-8222-222222222222' };

const chatFor = (user) => (
  <AuthProvider user={user}>
    <ChatWidget />
  </AuthProvider>
);
const renderChat = (user = TEST_USER) => render(chatFor(user));

// Identity sent with every request for TEST_USER.
const withIdentity = (sessionId) => ({ sessionId, ...TEST_USER });

const openChat = () => fireEvent.click(screen.getByRole('button', { name: 'Open chat' }));

const send = (text) => {
  fireEvent.change(screen.getByRole('textbox', { name: 'Message' }), { target: { value: text } });
  fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
};

beforeEach(() => {
  sessionStorage.clear();
  sendChatMessage.mockReset();
  sendChatMessage.mockResolvedValue({ status: 'needs_input', message: 'Agent reply' });
});

test('chat icon toggles between open and closed', () => {
  renderChat();

  const button = screen.getByRole('button', { name: 'Open chat' });
  expect(button).toHaveAttribute('aria-expanded', 'false');

  fireEvent.click(button);
  expect(screen.getByRole('button', { name: 'Close chat' })).toHaveAttribute('aria-expanded', 'true');
});

test('window is hidden until the icon is clicked', () => {
  renderChat();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  openChat();
  expect(screen.getByRole('dialog', { name: 'Email Drafter'})).toBeInTheDocument();
  expect(screen.getByText('Hi there! How can we help you today?')).toBeInTheDocument();
});

test('sending a message shows it, calls the agent and shows the reply', async () => {
  renderChat();
  openChat();
  send('Do you have vegan options?');

  expect(screen.getByText('Do you have vegan options?')).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'Message' })).toHaveValue('');
  expect(sendChatMessage).toHaveBeenCalledWith('Do you have vegan options?', withIdentity(getChatSessionId()));

  expect(await screen.findByText('Agent reply')).toBeInTheDocument();
});

test('creates the session id on first open, not before, and keeps it on reopen', async () => {
  renderChat();
  expect(getChatSessionId()).toBeNull();

  openChat();
  const sessionId = getChatSessionId();
  expect(sessionId).toMatch(/^[0-9a-f-]{36}$/);

  fireEvent.click(screen.getByRole('button', { name: 'Close chat' }));
  openChat();
  send('hi');
  await screen.findByText('Agent reply');

  expect(getChatSessionId()).toBe(sessionId);
  expect(sendChatMessage).toHaveBeenCalledWith('hi', withIdentity(sessionId));
});

test('after a page reload the same session and messages are restored', async () => {
  const { unmount } = renderChat();
  openChat();
  send('before reload');
  await screen.findByText('Agent reply');
  const sessionId = getChatSessionId();
  unmount();

  renderChat(); // simulates a reload: fresh component, same sessionStorage
  openChat();
  expect(screen.getByText('before reload')).toBeInTheDocument();
  expect(screen.getByText('Agent reply')).toBeInTheDocument();

  send('after reload');
  await waitFor(() => expect(screen.getAllByText('Agent reply')).toHaveLength(2));
  expect(sendChatMessage).toHaveBeenLastCalledWith('after reload', withIdentity(sessionId));
});

test('shows a typing indicator and blocks sending while waiting', async () => {
  let resolveReply;
  sendChatMessage.mockReturnValue(new Promise((resolve) => (resolveReply = resolve)));

  renderChat();
  openChat();
  send('first');

  expect(screen.getByText('Typing…')).toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox', { name: 'Message' }), { target: { value: 'second' } });
  expect(screen.getByRole('button', { name: 'Send message' })).toBeDisabled();

  resolveReply({ status: 'needs_input', message: 'done' });
  expect(await screen.findByText('done')).toBeInTheDocument();
  expect(screen.queryByText('Typing…')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Send message' })).toBeEnabled();
});

test('shows an error message when the agent call fails', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  sendChatMessage.mockRejectedValue(new Error('Network Error'));

  renderChat();
  openChat();
  send('hello');

  expect(await screen.findByText("Sorry, I couldn't reach the assistant. Please try again.")).toBeInTheDocument();
  console.error.mockRestore();
});

test('empty messages are not sent', () => {
  renderChat();
  openChat();

  fireEvent.change(screen.getByRole('textbox', { name: 'Message' }), { target: { value: '   ' } });
  expect(screen.getByRole('button', { name: 'Send message' })).toBeDisabled();
});

test('header close button and Escape both close the window, keeping messages', async () => {
  renderChat();
  openChat();
  send('hello');
  await screen.findByText('Agent reply');

  fireEvent.click(screen.getByRole('button', { name: 'Close chat window' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  openChat();
  expect(screen.getByText('hello')).toBeInTheDocument();
  expect(screen.getByText('Agent reply')).toBeInTheDocument();

  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

describe('new chat button', () => {
  const newChatButton = () => screen.getByRole('button', { name: 'Start new chat' });

  test('is disabled until there is something to clear', async () => {
    renderChat();
    openChat();
    expect(newChatButton()).toBeDisabled();

    send('hello');
    await screen.findByText('Agent reply');
    expect(newChatButton()).toBeEnabled();
  });

  test('creates a new session id, clears messages, and uses the new id for the next message', async () => {
    renderChat();
    openChat();
    send('old conversation');
    await screen.findByText('Agent reply');
    const oldSessionId = getChatSessionId();

    fireEvent.click(newChatButton());

    const newSessionId = getChatSessionId();
    expect(newSessionId).toMatch(/^[0-9a-f-]{36}$/);
    expect(newSessionId).not.toBe(oldSessionId);

    expect(screen.queryByText('old conversation')).not.toBeInTheDocument();
    expect(screen.queryByText('Agent reply')).not.toBeInTheDocument();
    expect(screen.getByText('Hi there! How can we help you today?')).toBeInTheDocument();
    expect(JSON.parse(sessionStorage.getItem('chat.messages'))).toHaveLength(1);
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveFocus();
    expect(newChatButton()).toBeDisabled();

    send('new conversation');
    await screen.findByText('Agent reply');
    expect(sendChatMessage).toHaveBeenLastCalledWith('new conversation', withIdentity(newSessionId));
  });

  test('a late reply from the previous session is dropped', async () => {
    let resolveOldReply;
    sendChatMessage.mockReturnValueOnce(new Promise((resolve) => (resolveOldReply = resolve)));

    renderChat();
    openChat();
    send('slow question');
    expect(screen.getByText('Typing…')).toBeInTheDocument();

    fireEvent.click(newChatButton());
    expect(screen.queryByText('Typing…')).not.toBeInTheDocument();

    await act(async () => resolveOldReply({ status: 'needs_input', message: 'stale reply' }));
    expect(screen.queryByText('stale reply')).not.toBeInTheDocument();
    expect(screen.queryByText('Typing…')).not.toBeInTheDocument();
    expect(JSON.parse(sessionStorage.getItem('chat.messages'))).toHaveLength(1); // only the welcome message
  });
});

describe('multi-tenant identity', () => {
  test('sends the current user and merchant with each message', async () => {
    renderChat();
    openChat();
    send('hello');
    await screen.findByText('Agent reply');

    expect(sendChatMessage).toHaveBeenCalledWith('hello', {
      sessionId: getChatSessionId(),
      userId: 'user-a',
      merchantId: '11111111-1111-4111-8111-111111111111',
    });
  });

  test('a different user/tenant does not get the previous conversation or session', async () => {
    const { rerender } = renderChat(TEST_USER);
    openChat();
    send('tenant A secret');
    await screen.findByText('Agent reply');
    const tenantASessionId = getChatSessionId();

    rerender(chatFor(OTHER_TENANT_USER)); // e.g. logout + login as someone else
    openChat();

    expect(screen.queryByText('tenant A secret')).not.toBeInTheDocument();
    expect(getChatSessionId()).not.toBe(tenantASessionId);

    send('hello from B');
    await screen.findByText('Agent reply');
    expect(sendChatMessage).toHaveBeenLastCalledWith('hello from B', {
      sessionId: getChatSessionId(),
      ...OTHER_TENANT_USER,
    });
  });

  test('a reload by the same user keeps the conversation', async () => {
    const { unmount } = renderChat(TEST_USER);
    openChat();
    send('still mine');
    await screen.findByText('Agent reply');
    unmount();

    renderChat(TEST_USER);
    openChat();
    expect(screen.getByText('still mine')).toBeInTheDocument();
  });
});
