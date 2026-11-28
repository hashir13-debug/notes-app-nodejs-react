import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pin, Save, X } from 'lucide-react';
import { noteService } from '../services/noteService';
import RichTextEditor from '../components/RichTextEditor';

export default function NoteEditorPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [isPinned, setIsPinned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    noteService
      .getNote(id)
      .then((note) => {
        setTitle(note.title || '');
        setContent(note.content || '');
        setCategory(note.category || 'General');
        setIsPinned(Boolean(note.isPinned));
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load note.'));
  }, [id, isEdit]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { title, content, category: category || 'General', isPinned };
      if (isEdit) {
        await noteService.updateNote(id, payload);
      } else {
        await noteService.createNote(payload);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save note.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/dashboard')}>
            <ArrowLeft size={16} /> Back
          </button>
          <div>
            <h1>{isEdit ? 'Edit Note' : 'New Note'}</h1>
            <p className="page-subtitle">Format your thoughts with the rich text editor</p>
          </div>
        </div>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label htmlFor="title">Note Title *</label>
              <input
                id="title"
                type="text"
                className="form-control"
                placeholder="e.g., System Design Meeting Notes"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Category</label>
              <input
                id="category"
                type="text"
                className="form-control"
                placeholder="Work, Personal, Study..."
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Content (Rich Text)</label>
            <RichTextEditor value={content} onChange={setContent} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontWeight: 500 }}>
              <input type="checkbox" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} />
              <Pin size={15} /> Pin this note to the top
            </label>

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
                <X size={16} /> Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                <Save size={16} /> {loading ? 'Saving...' : 'Save Note'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
