const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const env = require('../src/config/env');

describe('Defensive Infrastructure Validation Suite', () => {
  
  it('should return 400 and structured validation details when parameters break constraints', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ email: 'malformed_email', password: 'short' });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error', 'Validation Failed');
    expect(response.body.details.length).toBe(2);
  });

  it('should return 401 Unauthorized when an access request lacks a valid Bearer token', async () => {
    const response = await request(app).get('/api/secure/dashboard');
    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error', 'Unauthorized');
  });

  it('should return 403 Forbidden when an authenticated non-admin attempts access to admin paths', async () => {
    const userToken = jwt.sign({ id: '123', role: 'user' }, env.JWT_SECRET);
    const response = await request(app)
      .delete('/api/secure/purge-system')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(403);
    expect(response.body).toHaveProperty('error', 'Forbidden');
  });

  it('should trigger a 429 rate limit block on rapid duplicate auth sequence execution attempts', async () => {
    // Loop rapid parallel hits to trigger rate limit parameters on target route
    for (let i = 0; i < 5; i++) {
      await request(app).post('/api/auth/login').send({ email: 'test@email.com', password: 'valid_secure_password' });
    }
    
    const rateLimitedResponse = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@email.com', password: 'valid_secure_password' });

    expect(rateLimitedResponse.status).toBe(429);
    expect(rateLimitedResponse.body).toHaveProperty('error', 'Too Many Requests');
  });
});