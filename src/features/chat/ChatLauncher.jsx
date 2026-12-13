import Fab from '@mui/material/Fab';
import ChatIcon from '@mui/icons-material/Chat';
import CloseIcon from '@mui/icons-material/Close';

/**
 * Floating chat button pinned to the bottom-left corner.
 * Stateless: the parent owns `isOpen` and decides what a click does.
 */
const ChatLauncher = ({ isOpen, onToggle }) => (
  <Fab
    color="primary"
    aria-label={isOpen ? 'Close chat' : 'Open chat'}
    aria-expanded={isOpen}
    onClick={onToggle}
    sx={{ position: 'fixed', bottom: 24, left: 24, zIndex: 1300 }}
  >
    {isOpen ? <CloseIcon /> : <ChatIcon />}
  </Fab>
);

export default ChatLauncher;
