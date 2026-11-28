const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AppError = require('../errors/AppError');
const { logger } = require('../config/logger');
const { JWT_SECRET } = require('../middleware/authMiddleware');

class AuthService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async register({ fullName, email, password }) {
    if (!fullName || fullName.trim().length < 2) {
      throw new AppError('Full name must be at least 2 characters.', 400);
    }
    if (!email || !email.includes('@')) {
      throw new AppError('A valid email address is required.', 400);
    }
    if (!password || password.length < 6) {
      throw new AppError('Password must be at least 6 characters long.', 400);
    }

    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      logger.warn({ email }, 'Registration rejected: email already registered');
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await this.userRepository.create({
      fullName,
      email,
      passwordHash,
    });

    logger.info({ userId: created.id, email: created.email }, 'New user registered');
    return this.buildAuthPayload(created);
  }

  async login({ email, password }) {
    if (!email || !password) {
      throw new AppError('Email and password are required.', 400);
    }

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      logger.warn({ email }, 'Login failed: user not found');
      throw new AppError('Invalid email or password.', 401);
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      logger.warn({ email, userId: user.id }, 'Login failed: incorrect password');
      throw new AppError('Invalid email or password.', 401);
    }

    logger.info({ userId: user.id, email: user.email }, 'User logged in');
    return this.buildAuthPayload(user);
  }

  async getProfile(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User profile not found.', 404);
    }
    return this.formatUser(user);
  }

  buildAuthPayload(user) {
    const token = jwt.sign(
      { userId: user.id, email: user.email, fullName: user.full_name },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    return {
      token,
      user: this.formatUser(user),
    };
  }

  formatUser(user) {
    return {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      createdAt: user.created_at,
    };
  }
}

module.exports = AuthService;
