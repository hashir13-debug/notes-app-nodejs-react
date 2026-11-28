const { expect } = require('chai');
const sinon = require('sinon');
const AuthController = require('../../src/controllers/authController');

describe('AuthController', () => {
  let authService;
  let controller;
  let res;
  let next;

  beforeEach(() => {
    authService = {
      register: sinon.stub(),
      login: sinon.stub(),
      getProfile: sinon.stub(),
    };
    controller = new AuthController(authService);
    res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub(),
    };
    next = sinon.stub();
  });

  it('returns 201 on successful registration', async () => {
    const payload = { token: 'jwt', user: { id: 1, email: 'a@b.com' } };
    authService.register.resolves(payload);

    await controller.register({ body: { fullName: 'A', email: 'a@b.com', password: 'secret' } }, res, next);

    expect(res.status.calledWith(201)).to.equal(true);
    expect(res.json.calledWith(payload)).to.equal(true);
  });

  it('returns 200 on successful login', async () => {
    const payload = { token: 'jwt', user: { id: 1 } };
    authService.login.resolves(payload);

    await controller.login({ body: { email: 'a@b.com', password: 'secret' } }, res, next);

    expect(res.status.calledWith(200)).to.equal(true);
    expect(res.json.calledWith(payload)).to.equal(true);
  });

  it('forwards errors to global error middleware via next()', async () => {
    const err = new Error('Unauthorized');
    authService.getProfile.rejects(err);

    await controller.getProfile({ user: { id: 1 } }, res, next);

    expect(next.calledWith(err)).to.equal(true);
  });
});
