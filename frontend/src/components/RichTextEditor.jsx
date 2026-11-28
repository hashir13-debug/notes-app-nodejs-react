import { useEffect, useRef } from 'react';
import { Bold, Italic, Underline, List, ListOrdered, Heading2, Quote, RemoveFormatting } from 'lucide-react';

export default function RichTextEditor({ value, onChange }) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const applyFormat = (command, arg = null) => {
    if (typeof document.execCommand === 'function') {
      document.execCommand(command, false, arg);
    }
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
      editorRef.current.focus();
    }
  };

  return (
    <div className="rte-wrapper">
      <div className="rte-toolbar" role="toolbar" aria-label="Rich text formatting">
        <button type="button" className="rte-btn" title="Bold" onClick={() => applyFormat('bold')}>
          <Bold size={15} />
        </button>
        <button type="button" className="rte-btn" title="Italic" onClick={() => applyFormat('italic')}>
          <Italic size={15} />
        </button>
        <button type="button" className="rte-btn" title="Underline" onClick={() => applyFormat('underline')}>
          <Underline size={15} />
        </button>
        <button type="button" className="rte-btn" title="Heading" onClick={() => applyFormat('formatBlock', 'h2')}>
          <Heading2 size={15} />
        </button>
        <button type="button" className="rte-btn" title="Bullet List" onClick={() => applyFormat('insertUnorderedList')}>
          <List size={15} />
        </button>
        <button type="button" className="rte-btn" title="Numbered List" onClick={() => applyFormat('insertOrderedList')}>
          <ListOrdered size={15} />
        </button>
        <button type="button" className="rte-btn" title="Quote" onClick={() => applyFormat('formatBlock', 'blockquote')}>
          <Quote size={15} />
        </button>
        <button type="button" className="rte-btn" title="Clear Formatting" onClick={() => applyFormat('removeFormat')}>
          <RemoveFormatting size={15} />
        </button>
      </div>
      <div
        ref={editorRef}
        className="rte-surface"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label="Note content"
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
      />
    </div>
  );
}
