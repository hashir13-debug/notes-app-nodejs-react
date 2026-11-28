const { expect } = require('chai');
const sinon = require('sinon');
const NoteService = require('../../src/services/noteService');

describe('NoteService', () => {
  let noteRepo;
  let ioMock;
  let emitStub;
  let noteService;

  beforeEach(() => {
    noteRepo = {
      findAllByUser: sinon.stub(),
      findById: sinon.stub(),
      create: sinon.stub(),
      update: sinon.stub(),
      delete: sinon.stub(),
    };
    emitStub = sinon.stub();
    ioMock = { to: sinon.stub().returns({ emit: emitStub }) };
    noteService = new NoteService(noteRepo, ioMock);
  });

  afterEach(() => sinon.restore());

  it('lists notes formatted for the authenticated user', async () => {
    noteRepo.findAllByUser.resolves([
      { id: 1, user_id: 10, title: 'Sprint Notes', content: '<p>Hello</p>', category: 'Work', is_pinned: 1 },
    ]);

    const notes = await noteService.listNotes(10, { search: 'Sprint' });

    expect(notes).to.have.lengthOf(1);
    expect(notes[0].isPinned).to.equal(true);
    expect(notes[0].title).to.equal('Sprint Notes');
  });

  it('creates a note and emits a Socket.IO event', async () => {
    noteRepo.create.resolves({
      id: 5,
      user_id: 10,
      title: 'Meeting Notes',
      content: '<b>Agenda</b>',
      category: 'Work',
      is_pinned: 0,
    });

    const created = await noteService.createNote(10, {
      title: 'Meeting Notes',
      content: '<b>Agenda</b>',
      category: 'Work',
    });

    expect(created.id).to.equal(5);
    expect(ioMock.to.calledWith('user:10')).to.equal(true);
    expect(emitStub.calledWith('note:created', created)).to.equal(true);
  });

  it('throws 400 when creating a note without a title', async () => {
    try {
      await noteService.createNote(10, { title: '   ', content: 'Body' });
      expect.fail('Expected validation error');
    } catch (err) {
      expect(err.statusCode).to.equal(400);
    }
  });

  it('throws 404 when updating a note that does not exist', async () => {
    noteRepo.update.resolves(null);

    try {
      await noteService.updateNote(999, 10, { title: 'Updated' });
      expect.fail('Expected not found error');
    } catch (err) {
      expect(err.statusCode).to.equal(404);
    }
  });

  it('imports valid notes and skips invalid rows', async () => {
    noteRepo.create.resolves({ id: 1, user_id: 10, title: 'Valid', content: '', category: 'General', is_pinned: 0 });

    const result = await noteService.importNotes(10, [
      { title: 'Valid', content: '<p>Text</p>', category: 'Personal' },
      { title: '' },
    ]);

    expect(result.importedCount).to.equal(1);
    expect(result.skippedCount).to.equal(1);
    expect(result.errors).to.have.lengthOf(1);
  });
});
