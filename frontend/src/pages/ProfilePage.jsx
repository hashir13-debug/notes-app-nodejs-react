import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, LogOut, Mail, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, refreshProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(user);

  useEffect(() => {
    refreshProfile().then(setProfile).catch(() => {});
  }, [refreshProfile]);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>User Profile</h1>
          <p className="page-subtitle">Your NoteVault account details</p>
        </div>
        <button type="button" className="btn btn-danger" onClick={handleLogout}>
          <LogOut size={16} /> Logout
        </button>
      </div>

      <div className="card" style={{ maxWidth: 560 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22 }}>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              background: 'var(--primary-soft)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <UserCircle size={36} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem' }}>{profile?.fullName}</h2>
            <span className="badge">Authenticated Member</span>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 14, paddingTop: 18, borderTop: '1px solid var(--border)' }}>
          <div>
            <small className="page-subtitle" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Mail size={14} /> Email
            </small>
            <div style={{ fontWeight: 600 }}>{profile?.email}</div>
          </div>
          <div>
            <small className="page-subtitle" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={14} /> Joined
            </small>
            <div style={{ fontWeight: 600 }}>
              {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '—'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
