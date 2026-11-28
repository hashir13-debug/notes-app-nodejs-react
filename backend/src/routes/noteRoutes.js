const express = require('express');
const { authenticate } = require('../middleware/authMiddleware');

function createNoteRoutes(noteController) {
  const router = express.Router();
  router.use(authenticate);

  router.get('/', noteController.listNotes);
  router.get('/export', noteController.exportNotes);
  router.post('/import', noteController.importNotes);
  router.get('/:id', noteController.getNote);
  router.post('/', noteController.createNote);
  router.put('/:id', noteController.updateNote);
  router.delete('/:id', noteController.deleteNote);

  return router;
}

module.exports = createNoteRoutes;
