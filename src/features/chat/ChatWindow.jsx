import { useEffect, useRef, useState } from 'react';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import CloseIcon from '@mui/icons-material/Close';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import SendIcon from '@mui/icons-material/Send';

/**
 * Chat panel shown just above the ChatLauncher (bottom-left).
 * Stateless about messages: the parent passes `messages` and handles `onSend`.
 *
 * messages:  [{ id, sender: 'user' | 'agent', text, isError? }]
 * isSending: true while waiting for the agent; shows a typing bubble and blocks sending.
 * canStartNewChat: enables the "New chat" header button (false when there's nothing to clear).
 */
const ChatWindow = ({
  title = 'Email Drafter',
  messages,
  isSending = false,
  canStartNewChat = false,
  onSend,
  onNewChat,
  onClose,
}) => {
  const [draft, setDraft] = useState('');
  const listRef = useRef(null);
  const inputRef = useRef(null);

  // Focus the input when the window opens.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Keep the newest message in view.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, isSending]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || isSending) return;
    onSend(text);
    setDraft('');
  };

  const handleNewChat = () => {
    onNewChat();
    inputRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') onClose();
  };

  return (
    <Paper
      role="dialog"
      aria-label={title}
      elevation={8}
      onKeyDown={handleKeyDown}
      sx={{
        position: 'fixed',
        bottom: 96, // sits just above the 56px launcher at bottom: 24
        left: 24,
        zIndex: 1300,
        width: 'min(720px, calc(100vw - 48px))',
        height: 'min(960px, calc(100vh - 120px))',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 3,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 2,
          py: 1.5,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
        }}
      >
        <Typography variant="subtitle1" component="h2" sx={{ flexGrow: 1, fontWeight: 600 }}>
          {title}
        </Typography>
        <Tooltip title="New chat">
          {/* span so the tooltip still works while the button is disabled */}
          <span>
            <IconButton
              aria-label="Start new chat"
              onClick={handleNewChat}
              disabled={!canStartNewChat}
              size="small"
              sx={{ color: 'inherit', mr: 0.5, '&.Mui-disabled': { color: 'inherit', opacity: 0.4 } }}
            >
              <EditSquareIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <IconButton aria-label="Close chat window" onClick={onClose} size="small" sx={{ color: 'inherit' }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Message list */}
      <Box
        ref={listRef}
        role="log"
        aria-live="polite"
        sx={{
          flexGrow: 1,
          overflowY: 'auto',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          bgcolor: 'grey.50',
        }}
      >
        {messages.map((message) => {
          const isUser = message.sender === 'user';
          return (
            <Box
              key={message.id}
              sx={{
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                px: 1.5,
                py: 1,
                borderRadius: 2,
                bgcolor: isUser ? 'primary.main' : 'background.paper',
                color: isUser ? 'common.white' : message.isError ? 'error.main' : 'text.primary',
                boxShadow: isUser ? 0 : 1,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {/* color="inherit" so the global `p { color }` rule in index.css doesn't override the bubble's color */}
              <Typography variant="body2" color="inherit">{message.text}</Typography>
            </Box>
          );
        })}
        {isSending && (
          <Box
            sx={{
              alignSelf: 'flex-start',
              px: 1.5,
              py: 1,
              borderRadius: 2,
              bgcolor: 'background.paper',
              boxShadow: 1,
              color: 'text.secondary',
              fontStyle: 'italic',
            }}
          >
            <Typography variant="body2" color="inherit">Typing…</Typography>
          </Box>
        )}
      </Box>

      <Divider />

      {/* Input box */}
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', alignItems: 'center', px: 1.5, py: 1 }}>
        <InputBase
          inputRef={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Type a message…"
          inputProps={{ 'aria-label': 'Message' }}
          sx={{ flexGrow: 1, fontSize: 14 }}
        />
        <IconButton type="submit" color="primary" aria-label="Send message" disabled={!draft.trim() || isSending}>
          <SendIcon />
        </IconButton>
      </Box>
    </Paper>
  );
};

export default ChatWindow;
