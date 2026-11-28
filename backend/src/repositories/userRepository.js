const { pool } = require('../config/db');

class UserRepository {
  constructor(dbPool = pool) {
    this.db = dbPool;
  }

  async findByEmail(email) {
    const [rows] = await this.db.execute(
      'SELECT id, full_name, email, password_hash, created_at FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1',
      [email.trim()]
    );
    return rows[0] || null;
  }

  async findById(id) {
    const [rows] = await this.db.execute(
      'SELECT id, full_name, email, created_at FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  }

  async create({ fullName, email, passwordHash }) {
    const [result] = await this.db.execute(
      'INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)',
      [fullName.trim(), email.trim().toLowerCase(), passwordHash]
    );
    return this.findById(result.insertId);
  }
}

module.exports = UserRepository;
