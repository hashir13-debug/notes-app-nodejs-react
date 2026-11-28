require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { createApp } = require('./app');
const { initDatabase } = require('./config/db');
const { logger } = require('./config/logger');
const { JWT_SECRET } = require('./middleware/authMiddleware');

const PORT = Number(process.env.PORT || 5001);

async function startServer() {
  const { app, noteService } = createApp();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Unauthorized'));
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      socket.userId = decoded.userId;
      return next();
    } catch {
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const room = `user:${socket.userId}`;
    socket.join(room);
    logger.info({ socketId: socket.id, userId: socket.userId }, 'Socket.IO client connected');

    socket.on('disconnect', () => {
      logger.info({ socketId: socket.id, userId: socket.userId }, 'Socket.IO client disconnected');
    });
  });

  noteService.setSocketServer(io);

  try {
    await initDatabase();
  } catch (err) {
    logger.error({ err }, 'Database initialization failed — make sure MySQL is running');
  }

  server.listen(PORT, () => {
    logger.info({ port: PORT }, 'Notes App API server listening');
  });
}

startServer();
