import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Auth and RBAC (e2e)', () => {
  let app: INestApplication;

  const login = async (email: string, password: string): Promise<string> => {
    const res = await request(app.getHttpServer()).post('/auth/login').send({ email, password }).expect(200);
    return res.body.access_token;
  };
  const bearer = (token: string) => ({ Authorization: 'Bearer ' + token });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects requests without a token', async () => {
    await request(app.getHttpServer()).get('/projects').expect(401);
  });

  it('rejects a tampered token', async () => {
    const token = await login('viewer@example.com', 'Viewer#Demo2025');
    await request(app.getHttpServer()).get('/projects').set(bearer(token + 'x')).expect(401);
  });

  it('rejects bad credentials without revealing which part was wrong', async () => {
    const unknown = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'nobody@example.com', password: 'x' })
      .expect(401);
    const wrongPassword = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@example.com', password: 'x' })
      .expect(401);
    expect(unknown.body.message).toEqual(wrongPassword.body.message);
  });

  it('returns the caller identity from /auth/me', async () => {
    const token = await login('Editor@Example.com', 'Editor#Demo2025');
    const res = await request(app.getHttpServer()).get('/auth/me').set(bearer(token)).expect(200);
    expect(res.body).toMatchObject({ sub: 'u2', email: 'editor@example.com', role: 'editor' });
  });

  it('lets viewers read but not write', async () => {
    const token = await login('viewer@example.com', 'Viewer#Demo2025');
    await request(app.getHttpServer()).get('/projects').set(bearer(token)).expect(200);
    await request(app.getHttpServer()).post('/projects').set(bearer(token)).send({ name: 'Nope' }).expect(403);
  });

  it('lets editors create but not delete', async () => {
    const token = await login('editor@example.com', 'Editor#Demo2025');
    const created = await request(app.getHttpServer())
      .post('/projects')
      .set(bearer(token))
      .send({ name: 'Mobile app' })
      .expect(201);
    expect(created.body).toMatchObject({ name: 'Mobile app', ownerId: 'u2' });
    await request(app.getHttpServer()).delete('/projects/' + created.body.id).set(bearer(token)).expect(403);
  });

  it('lets admins delete, and 404s on unknown ids', async () => {
    const token = await login('admin@example.com', 'Admin#Demo2025');
    await request(app.getHttpServer()).delete('/projects/1').set(bearer(token)).expect(204);
    await request(app.getHttpServer()).delete('/projects/1').set(bearer(token)).expect(404);
  });

  it('validates input', async () => {
    const token = await login('admin@example.com', 'Admin#Demo2025');
    await request(app.getHttpServer()).post('/projects').set(bearer(token)).send({ name: 'x' }).expect(400);
    await request(app.getHttpServer()).post('/auth/login').send({}).expect(400);
  });
});
