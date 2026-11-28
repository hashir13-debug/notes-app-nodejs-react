const { expect } = require('chai');
const sinon = require('sinon');
const NoteController = require('../../src/controllers/noteController');

describe('NoteController', () => {
  let noteService;
  let controller;
  let res;
  let next;

  beforeEach(() => {
    noteService = {
      listNotes: sinon.stub(),
      getNoteById: sinon.stub(),
      createNote: sinon.stub(),
      updateNote: sinon.stub(),
      deleteNote: sinon.stub(),
      importNotes: sinon.stub(),
    };
    controller = new NoteController(noteService);
    res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub(),
      send: sinon.stub(),
      setHeader: sinon.stub(),
    };
    next = sinon.stub();
  });

  it('lists notes with 200 status', async () => {
    noteService.listNotes.resolves([{ id: 1, title: 'Note 1' }]);

    await controller.listNotes({ user: { id: 5 }, query: { search: 'Note' } }, res, next);

    expect(res.status.calledWith(200)).to.equal(true);
    expect(res.json.calledWith([{ id: 1, title: 'Note 1' }])).to.equal(true);
  });

  it('creates a note with 201 status', async () => {
    const created = { id: 2, title: 'New Note' };
    noteService.createNote.resolves(created);

    await controller.createNote({ user: { id: 5 }, body: { title: 'New Note' } }, res, next);

    expect(res.status.calledWith(201)).to.equal(true);
    expect(res.json.calledWith(created)).to.equal(true);
  });

  it('deletes a note and returns 204', async () => {
    noteService.deleteNote.resolves();

    await controller.deleteNote({ user: { id: 5 }, params: { id: '2' } }, res, next);

    expect(res.status.calledWith(204)).to.equal(true);
    expect(res.send.calledOnce).to.equal(true);
  });
});
