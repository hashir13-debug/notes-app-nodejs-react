const { pool } = require('../config/db');

class NoteRepository {
  constructor(dbPool = pool) {
    this.db = dbPool;
  }

  async findAllByUser(userId, filters = {}) {
    const conditions = ['user_id = ?'];
    const params = [userId];

    if (filters.search) {
      conditions.push('(LOWER(title) LIKE ? OR LOWER(content) LIKE ? OR LOWER(category) LIKE ?)');
      const term = `%${filters.search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    if (filters.category) {
      conditions.push('LOWER(category) = LOWER(?)');
      params.push(filters.category.trim());
    }

    if (filters.pinned === 'true' || filters.pinned === true) {
      conditions.push('is_pinned = 1');
    }

    const sql = `
      SELECT id, user_id, title, content, category, is_pinned, created_at, updated_at
      FROM notes
      WHERE ${conditions.join(' AND ')}
      ORDER BY is_pinned DESC, updated_at DESC
    `;

    const [rows] = await this.db.execute(sql, params);
    return rows;
  }

  async findById(id, userId) {
    const [rows] = await this.db.execute(
      'SELECT id, user_id, title, content, category, is_pinned, created_at, updated_at FROM notes WHERE id = ? AND user_id = ? LIMIT 1',
      [id, userId]
    );
    return rows[0] || null;
  }

  async create({ userId, title, content, category = 'General', isPinned = false }) {
    const [result] = await this.db.execute(
      'INSERT INTO notes (user_id, title, content, category, is_pinned) VALUES (?, ?, ?, ?, ?)',
      [userId, title.trim(), content, category.trim() || 'General', isPinned ? 1 : 0]
    );
    return this.findById(result.insertId, userId);
  }

  async update(id, userId, { title, content, category = 'General', isPinned = false }) {
    const [result] = await this.db.execute(
      'UPDATE notes SET title = ?, content = ?, category = ?, is_pinned = ? WHERE id = ? AND user_id = ?',
      [title.trim(), content, category.trim() || 'General', isPinned ? 1 : 0, id, userId]
    );
    if (result.affectedRows === 0) {
      return null;
    }
    return this.findById(id, userId);
  }

  async delete(id, userId) {
    const [result] = await this.db.execute('DELETE FROM notes WHERE id = ? AND user_id = ?', [id, userId]);
    return result.affectedRows > 0;
  }
}

module.exports = NoteRepository;
