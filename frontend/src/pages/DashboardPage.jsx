import { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Download, Pencil, Pin, Plus, Search, Trash2, Upload } from 'lucide-react';
import { noteService } from '../services/noteService';
import { useAuth } from '../context/AuthContext';

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [filters, setFilters] = useState({ search: '', category: '', pinned: false });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const loadNotes = useCallback(async () => {
    try {
      setError('');
      const data = await noteService.listNotes(filters);
      setNotes(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load notes.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadNotes();
    const handler = () => loadNotes();
    window.addEventListener('notevault:refresh', handler);
    return () => window.removeEventListener('notevault:refresh', handler);
  }, [loadNotes]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this note permanently?')) return;
    try {
      await noteService.deleteNote(id);
      setMessage('Note deleted.');
      loadNotes();
    } catch {
      setError('Could not delete note.');
    }
  };

  const handleExport = async () => {
    try {
      const data = await noteService.exportNotes();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `notes-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Failed to export notes.');
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      const result = await noteService.importNotes(list);
      setMessage(`Imported ${result.importedCount} note(s), skipped ${result.skippedCount}.`);
      loadNotes();
    } catch {
      setError('Invalid JSON file. Provide an array of note objects with "title" and "content".');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{user?.fullName ? `${user.fullName}'s Notes` : 'My Notes'}</h1>
          <p className="page-subtitle">Create, format, search, and sync your personal notes</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport}>
            <Download size={15} /> Export JSON
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileInputRef.current?.click()}>
            <Upload size={15} /> Import JSON
          </button>
          <input ref={fileInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
          <Link to="/notes/new" className="btn btn-primary btn-sm">
            <Plus size={16} /> New Note
          </Link>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="filters-bar">
        <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: 36 }}
            placeholder="Search notes by title, content, or category..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
        </div>

        <input
          type="text"
          className="form-control"
          style={{ width: 170 }}
          placeholder="Filter category..."
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
        />

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.9rem' }}>
          <input
            type="checkbox"
            checked={filters.pinned}
            onChange={(e) => setFilters((f) => ({ ...f, pinned: e.target.checked }))}
          />
          Pinned only
        </label>
      </div>

      {loading ? (
        <div className="card empty-state">Loading notes...</div>
      ) : notes.length === 0 ? (
        <div className="card empty-state">
          <p style={{ marginBottom: 14 }}>No notes found. Start writing your first rich-text note!</p>
          <Link to="/notes/new" className="btn btn-primary btn-sm">
            <Plus size={16} /> Create First Note
          </Link>
        </div>
      ) : (
        <div className="notes-grid">
          {notes.map((note) => (
            <article key={note.id} className={`note-card ${note.isPinned ? 'pinned' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{note.title}</h3>
                {note.isPinned && <Pin size={16} color="var(--primary)" />}
              </div>

              <div>
                <span className="badge">{note.category}</span>
              </div>

              <p className="note-preview">{stripHtml(note.content) || 'Empty note'}</p>

              <div className="note-meta">
                <span>{note.updatedAt ? new Date(note.updatedAt).toLocaleDateString() : ''}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Link to={`/notes/${note.id}/edit`} className="btn btn-secondary btn-sm" title="Edit Note">
                    <Pencil size={14} /> Edit
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    title="Delete Note"
                    onClick={() => handleDelete(note.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
