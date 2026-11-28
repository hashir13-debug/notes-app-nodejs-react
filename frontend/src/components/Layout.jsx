import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BookOpen, FilePlus2, LayoutGrid, LogOut, Radio, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createNoteSocket } from '../services/socketService';

export default function Layout() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [connected, setConnected] = useState(false);
  const [liveToast, setLiveToast] = useState('');

  useEffect(() => {
    if (!token) return undefined;

    const socket = createNoteSocket(token);
    const notify = (msg) => {
      setLiveToast(msg);
      window.dispatchEvent(new CustomEvent('notevault:refresh'));
      setTimeout(() => setLiveToast(''), 3500);
    };

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('note:created', (n) => notify(`Note created: "${n.title}"`));
    socket.on('note:updated', (n) => notify(`Note updated: "${n.title}"`));
    socket.on('note:deleted', () => notify('Note deleted'));
    socket.on('notes:imported', (d) => notify(`Imported ${d.count} note(s)`));

    return () => {
      socket.disconnect();
    };
  }, [token]);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <BookOpen size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.1rem', color: '#fff' }}>NoteVault</h2>
            <small style={{ color: '#94a3b8', fontSize: '0.72rem' }}>{user?.fullName || 'Workspace'}</small>
          </div>
        </div>

        <nav className="nav-links">
          <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <LayoutGrid size={18} />
            <span>My Notes</span>
          </NavLink>
          <NavLink to="/notes/new" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <FilePlus2 size={18} />
            <span>New Note</span>
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <UserCircle size={18} />
            <span>User Profile</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="live-pill">
            <span className={`live-dot ${connected ? '' : 'offline'}`} />
            <Radio size={14} />
            <span>{connected ? 'Socket.IO Live' : 'Realtime Offline'}</span>
          </div>
          <button type="button" className="nav-link" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        {liveToast && <div className="alert alert-info">{liveToast}</div>}
        <Outlet />
      </main>
    </div>
  );
}
