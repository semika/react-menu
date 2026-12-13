import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

import NavBar from './NavBar';
import AppRoutes from './AppRoutes';
import useFirebaseMessaging from '../features/notifications/useFirebaseMessaging';
import ChatWidget from '../features/chat/ChatWidget';
import { AuthProvider } from '../features/auth/AuthContext';

function App() {
  useFirebaseMessaging();

  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <AppRoutes />
        <ToastContainer />
        <ChatWidget />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
