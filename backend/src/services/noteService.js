const AppError = require('../errors/AppError');
const { logger } = require('../config/logger');

class NoteService {
  constructor(noteRepository, io = null) {
    this.noteRepository = noteRepository;
    this.io = io;
  }

  setSocketServer(io) {
    this.io = io;
  }

  async listNotes(userId, filters = {}) {
    const rows = await this.noteRepository.findAllByUser(userId, filters);
    return rows.map(this.formatNote);
  }

  async getNoteById(noteId, userId) {
    const note = await this.noteRepository.findById(noteId, userId);
    if (!note) {
      throw new AppError(`Note with ID ${noteId} not found.`, 404);
    }
    return this.formatNote(note);
  }

  async createNote(userId, payload) {
    if (!payload.title || payload.title.trim().length === 0) {
      throw new AppError('Note title is required.', 400);
    }

    const created = await this.noteRepository.create({
      userId,
      title: payload.title,
      content: payload.content || '',
      category: payload.category || 'General',
      isPinned: Boolean(payload.isPinned),
    });

    const formatted = this.formatNote(created);
    logger.info({ userId, noteId: formatted.id }, 'Note created');
    this.emitToUser(userId, 'note:created', formatted);
    return formatted;
  }

  async updateNote(noteId, userId, payload) {
    if (!payload.title || payload.title.trim().length === 0) {
      throw new AppError('Note title is required.', 400);
    }

    const updated = await this.noteRepository.update(noteId, userId, {
      title: payload.title,
      content: payload.content || '',
      category: payload.category || 'General',
      isPinned: Boolean(payload.isPinned),
    });

    if (!updated) {
      throw new AppError(`Note with ID ${noteId} not found.`, 404);
    }

    const formatted = this.formatNote(updated);
    logger.info({ userId, noteId: formatted.id }, 'Note updated');
    this.emitToUser(userId, 'note:updated', formatted);
    return formatted;
  }

  async deleteNote(noteId, userId) {
    const deleted = await this.noteRepository.delete(noteId, userId);
    if (!deleted) {
      throw new AppError(`Note with ID ${noteId} not found.`, 404);
    }

    logger.info({ userId, noteId }, 'Note deleted');
    this.emitToUser(userId, 'note:deleted', { id: Number(noteId) });
  }

  async importNotes(userId, items) {
    if (!Array.isArray(items)) {
      throw new AppError('Import payload must be an array of notes.', 400);
    }

    let importedCount = 0;
    let skippedCount = 0;
    const errors = [];

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (!item || !item.title || !String(item.title).trim()) {
        skippedCount += 1;
        errors.push(`Item ${i + 1}: Title is required.`);
        continue;
      }

      await this.noteRepository.create({
        userId,
        title: String(item.title),
        content: item.content ? String(item.content) : '',
        category: item.category ? String(item.category) : 'General',
        isPinned: Boolean(item.isPinned),
      });
      importedCount += 1;
    }

    logger.info({ userId, importedCount, skippedCount }, 'Notes imported');
    if (importedCount > 0) {
      this.emitToUser(userId, 'notes:imported', { count: importedCount });
    }

    return { importedCount, skippedCount, errors };
  }

  emitToUser(userId, event, data) {
    if (this.io) {
      this.io.to(`user:${userId}`).emit(event, data);
    }
  }

  formatNote(row) {
    return {
      id: row.id,
      userId: row.user_id,
      title: row.title,
      content: row.content,
      category: row.category,
      isPinned: Boolean(row.is_pinned),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

module.exports = NoteService;
