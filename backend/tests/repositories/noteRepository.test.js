const { expect } = require('chai');
const sinon = require('sinon');
const NoteRepository = require('../../src/repositories/noteRepository');

describe('NoteRepository (Data Access Layer)', () => {
  let dbMock;
  let repo;

  beforeEach(() => {
    dbMock = { execute: sinon.stub() };
    repo = new NoteRepository(dbMock);
  });

  it('queries notes scoped to userId with search and category filters', async () => {
    dbMock.execute.resolves([[{ id: 1, title: 'MySQL Guide', category: 'Tech' }]]);

    const rows = await repo.findAllByUser(7, { search: 'mysql', category: 'Tech', pinned: 'true' });

    expect(rows).to.have.lengthOf(1);
    const [sql, params] = dbMock.execute.firstCall.args;
    expect(sql).to.include('user_id = ?');
    expect(sql).to.include('is_pinned = 1');
    expect(params[0]).to.equal(7);
  });

  it('inserts a note and returns the created record', async () => {
    dbMock.execute
      .onFirstCall()
      .resolves([{ insertId: 42 }])
      .onSecondCall()
      .resolves([[{ id: 42, user_id: 7, title: 'Saved Note', content: '<p>Hi</p>', category: 'General', is_pinned: 0 }]]);

    const created = await repo.create({ userId: 7, title: 'Saved Note', content: '<p>Hi</p>' });

    expect(created.id).to.equal(42);
    expect(dbMock.execute.calledTwice).to.equal(true);
  });

  it('returns true when a note row is deleted', async () => {
    dbMock.execute.resolves([{ affectedRows: 1 }]);

    const deleted = await repo.delete(42, 7);

    expect(deleted).to.equal(true);
  });
});
