const { expect } = require('chai');
const sinon = require('sinon');
const bcrypt = require('bcryptjs');
const AuthService = require('../../src/services/authService');

describe('AuthService', () => {
  let userRepo;
  let authService;

  beforeEach(() => {
    userRepo = {
      findByEmail: sinon.stub(),
      findById: sinon.stub(),
      create: sinon.stub(),
    };
    authService = new AuthService(userRepo);
  });

  afterEach(() => sinon.restore());

  it('registers a new user and returns a JWT token', async () => {
    userRepo.findByEmail.resolves(null);
    userRepo.create.resolves({
      id: 1,
      full_name: 'Muhammad Hashir',
      email: 'hashir@notes.io',
      created_at: new Date(),
    });

    const result = await authService.register({
      fullName: 'Muhammad Hashir',
      email: 'hashir@notes.io',
      password: 'Password@123',
    });

    expect(result.token).to.be.a('string').and.not.be.empty;
    expect(result.user.id).to.equal(1);
    expect(result.user.email).to.equal('hashir@notes.io');
  });

  it('throws 409 conflict when email is already registered', async () => {
    userRepo.findByEmail.resolves({ id: 2, email: 'dup@notes.io' });

    try {
      await authService.register({
        fullName: 'Duplicate User',
        email: 'dup@notes.io',
        password: 'Password@123',
      });
      expect.fail('Expected conflict error');
    } catch (err) {
      expect(err.statusCode).to.equal(409);
    }
  });

  it('logs in a user with valid credentials', async () => {
    const hash = await bcrypt.hash('Secret@123', 6);
    userRepo.findByEmail.resolves({
      id: 3,
      full_name: 'Hashir',
      email: 'hashir@notes.io',
      password_hash: hash,
      created_at: new Date(),
    });

    const result = await authService.login({
      email: 'hashir@notes.io',
      password: 'Secret@123',
    });

    expect(result.token).to.be.a('string');
    expect(result.user.id).to.equal(3);
  });

  it('throws 401 when password is invalid', async () => {
    const hash = await bcrypt.hash('CorrectPassword', 6);
    userRepo.findByEmail.resolves({
      id: 3,
      email: 'hashir@notes.io',
      password_hash: hash,
    });

    try {
      await authService.login({ email: 'hashir@notes.io', password: 'WrongPassword' });
      expect.fail('Expected unauthorized error');
    } catch (err) {
      expect(err.statusCode).to.equal(401);
    }
  });
});
