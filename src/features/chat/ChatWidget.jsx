import { useEffect, useRef, useState } from 'react';
import ChatLauncher from './ChatLauncher';
import ChatWindow from './ChatWindow';
import { sendChatMessage } from './chatApi';
import {
  claimChatSession,
  getChatSessionId,
  getOrCreateChatSessionId,
  loadChatMessages,
  saveChatMessages,
  startNewChatSession,
} from './chatSession';
import { useCurrentUser } from '../auth/AuthContext';

const WELCOME_MESSAGE = { id: 0, sender: 'agent', text: 'Hi there! How can we help you today?' };
const ERROR_TEXT = "Sorry, I couldn't reach the assistant. Please try again.";

/**
 * Chat for the current user. Keyed by merchant + user, so if either changes
 * (e.g. after login/logout) React remounts the chat with fresh state and the
 * previous user's conversation is discarded.
 */
const ChatWidget = () => {
  const { userId, merchantId } = useCurrentUser();
  return <UserChat key={`${merchantId}:${userId}`} userId={userId} merchantId={merchantId} />;
};

/**
 * Owns the chat state (open/closed, session, messages, pending request) and
 * renders the launcher and window.
 *
 * The session id is created the first time the window is opened in this
 * browser session, and replaced when the user starts a new chat. It and the
 * messages are kept in sessionStorage, so the conversation survives closing
 * the window and reloading the page.
 */
const UserChat = ({ userId, merchantId }) => {
  // Runs once per mount: take ownership of the stored chat (clearing another
  // user's/tenant's), then read what's left.
  const [initial] = useState(() => {
    claimChatSession(`${merchantId}:${userId}`);
    return {
      sessionId: getChatSessionId(),
      messages: loadChatMessages() || [WELCOME_MESSAGE],
    };
  });

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(initial.messages);
  const [isSending, setIsSending] = useState(false);
  // A ref (not state) so an in-flight request can check whether the session
  // changed while it was waiting.
  const sessionIdRef = useRef(initial.sessionId);
  const nextId = useRef(Math.max(...initial.messages.map((m) => m.id)) + 1);

  useEffect(() => {
    saveChatMessages(messages);
  }, [messages]);

  const addMessage = (message) =>
    setMessages((prev) => [...prev, { id: nextId.current++, ...message }]);

  const handleSend = async (text) => {
    const requestSessionId = sessionIdRef.current;
    addMessage({ sender: 'user', text });
    setIsSending(true);

    let reply;
    try {
      const output = await sendChatMessage(text, { sessionId: requestSessionId, userId, merchantId });
      reply = { sender: 'agent', text: output.message };
    } catch (error) {
      console.error('Chat request failed', error);
      reply = { sender: 'agent', text: ERROR_TEXT, isError: true };
    }

    // A new chat was started while waiting: this reply belongs to the old one.
    if (sessionIdRef.current !== requestSessionId) return;

    addMessage(reply);
    setIsSending(false);
  };

  const handleNewChat = () => {
    sessionIdRef.current = startNewChatSession();
    nextId.current = WELCOME_MESSAGE.id + 1;
    setMessages([WELCOME_MESSAGE]);
    setIsSending(false);
  };

  const handleToggle = () => {
    if (!isOpen && !sessionIdRef.current) sessionIdRef.current = getOrCreateChatSessionId();
    setIsOpen((open) => !open);
  };

  return (
    <>
      {isOpen && (
        <ChatWindow
          messages={messages}
          isSending={isSending}
          canStartNewChat={messages.length > 1}
          onSend={handleSend}
          onNewChat={handleNewChat}
          onClose={() => setIsOpen(false)}
        />
      )}
      <ChatLauncher isOpen={isOpen} onToggle={handleToggle} />
    </>
  );
};

export default ChatWidget;
