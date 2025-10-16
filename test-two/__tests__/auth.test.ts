import request from 'supertest';
import app from '../server'; 
import User from '../models/User';
import { redisMock } from './setup'; 

describe('Auth Endpoints', () => {
  beforeEach(async () => {
    await User.deleteMany({});
    await redisMock.flushall(); // Clear mock Redis
  });

  it('should signup a new user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/signup')
      .send({ username: 'testuser', password: 'testpass123' })
      .expect(201);
    expect(res.body.message).toBe('User created');

    const user = await User.findOne({ username: 'testuser' });
    expect(user).toBeTruthy();
  });

  it('should signin and return tokens', async () => {
    await request(app).post('/api/v1/auth/signup').send({ username: 'testuser', password: 'testpass123' });

    const res = await request(app)
      .post('/api/v1/auth/signin')
      .send({ username: 'testuser', password: 'testpass123' })
      .expect(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();

    // Verify Redis stored refresh token
    const storedToken = await redisMock.get(`refresh:${res.body.refreshToken.split('.')[2]}`);
    expect(storedToken).toBe(res.body.refreshToken);
  });

  it('should refresh token', async () => {
    await request(app).post('/api/v1/auth/signup').send({ username: 'testuser', password: 'testpass123' });
    const signinRes = await request(app).post('/api/v1/auth/signin').send({ username: 'testuser', password: 'testpass123' });

    const res = await request(app)
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken: signinRes.body.refreshToken })
      .expect(200);
    expect(res.body.accessToken).toBeDefined();
  });
});