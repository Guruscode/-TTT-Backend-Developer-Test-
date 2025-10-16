import request from 'supertest';
import app from '../server';
import Account from '../models/Account';
import User from '../models/User';
import { redisMock } from './setup';

describe('Transfer Endpoints', () => {
  let adminToken: string;
  let userToken: string;
  let account1: any;
  let account2: any;

  beforeEach(async () => {
    await User.deleteMany({});
    await Account.deleteMany({});
    await redisMock.flushall();

    // Create admin and user
    await request(app).post('/api/v1/auth/signup').send({ username: 'admin', password: 'adminpass', role: 'admin' });
    await request(app).post('/api/v1/auth/signup').send({ username: 'user', password: 'userpass' });

    const adminSignin = await request(app).post('/api/v1/auth/signin').send({ username: 'admin', password: 'adminpass' });
    adminToken = adminSignin.body.accessToken;

    const userSignin = await request(app).post('/api/v1/auth/signin').send({ username: 'user', password: 'userpass' });
    userToken = userSignin.body.accessToken;

    // Seed accounts
    const adminUser = await User.findOne({ username: 'admin' });
    if (!adminUser) throw new Error('Admin user not found');
    account1 = await new Account({ userId: adminUser._id, balance: 1000, accountNumber: '12345' }).save();
    account2 = await new Account({ userId: adminUser._id, balance: 500, accountNumber: '67890' }).save();
  });

  it('should transfer funds (authenticated)', async () => {
    const res = await request(app)
      .post('/api/v1/transfer')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ toAccount: '67890', amount: 100 })
      .expect(200);
    expect(res.body.message).toBe('Transfer successful');
    expect(res.body.balance).toBe(900);
  });

  it('should get all accounts (admin only)', async () => {
    const res = await request(app)
      .get('/api/v1/transfer/all')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].balance).toBe(1000);
  });

  it('should forbid non-admin from getting all accounts', async () => {
    await request(app)
      .get('/api/v1/transfer/all')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403);
  });
});