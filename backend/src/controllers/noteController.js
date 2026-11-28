class NoteController {
  constructor(noteService) {
    this.noteService = noteService;
  }

  listNotes = async (req, res, next) => {
    try {
      const notes = await this.noteService.listNotes(req.user.id, req.query);
      res.status(200).json(notes);
    } catch (err) {
      next(err);
    }
  };

  getNote = async (req, res, next) => {
    try {
      const note = await this.noteService.getNoteById(Number(req.params.id), req.user.id);
      res.status(200).json(note);
    } catch (err) {
      next(err);
    }
  };

  createNote = async (req, res, next) => {
    try {
      const created = await this.noteService.createNote(req.user.id, req.body);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  };

  updateNote = async (req, res, next) => {
    try {
      const updated = await this.noteService.updateNote(Number(req.params.id), req.user.id, req.body);
      res.status(200).json(updated);
    } catch (err) {
      next(err);
    }
  };

  deleteNote = async (req, res, next) => {
    try {
      await this.noteService.deleteNote(Number(req.params.id), req.user.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };

  exportNotes = async (req, res, next) => {
    try {
      const notes = await this.noteService.listNotes(req.user.id);
      res.setHeader('Content-Disposition', 'attachment; filename="notes-export.json"');
      res.status(200).json(notes);
    } catch (err) {
      next(err);
    }
  };

  importNotes = async (req, res, next) => {
    try {
      const result = await this.noteService.importNotes(req.user.id, req.body);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };
}

module.exports = NoteController;
