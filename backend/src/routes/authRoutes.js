const express = require('express');
const { authenticate } = require('../middleware/authMiddleware');

function createAuthRoutes(authController) {
  const router = express.Router();
  router.post('/register', authController.register);
  router.post('/login', authController.login);
  router.get('/profile', authenticate, authController.getProfile);
  return router;
}

module.exports = createAuthRoutes;
