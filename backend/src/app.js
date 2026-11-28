const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { httpLogger } = require('./config/logger');
const { notFoundHandler, globalErrorHandler } = require('./middleware/errorHandler');
const UserRepository = require('./repositories/userRepository');
const NoteRepository = require('./repositories/noteRepository');
const AuthService = require('./services/authService');
const NoteService = require('./services/noteService');
const AuthController = require('./controllers/authController');
const NoteController = require('./controllers/noteController');
const createAuthRoutes = require('./routes/authRoutes');
const createNoteRoutes = require('./routes/noteRoutes');

function createApp(dependencies = {}) {
  const app = express();

  const userRepository = dependencies.userRepository || new UserRepository();
  const noteRepository = dependencies.noteRepository || new NoteRepository();
  const authService = dependencies.authService || new AuthService(userRepository);
  const noteService = dependencies.noteService || new NoteService(noteRepository);
  const authController = new AuthController(authService);
  const noteController = new NoteController(noteService);

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(httpLogger);

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'Healthy', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', createAuthRoutes(authController));
  app.use('/api/notes', createNoteRoutes(noteController));

  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return { app, noteService };
}

module.exports = { createApp };
