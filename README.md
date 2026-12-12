# nestjs-rbac-auth-api

A compact NestJS REST API showing how I structure authentication and role-based access control: every route is protected by default, roles are declared next to the handler, and the whole flow is covered by end-to-end tests.

## Features

- **JWT access tokens** — 15-minute expiry, issuer checked on verify, secret from `JWT_SECRET`
- **Secure by default** — a global guard requires a valid token unless a route is marked `@Public()`
- **Declarative RBAC** — `@Roles('editor', 'admin')` on a handler; a second global guard enforces it
- **Password hashing** with bcrypt, plus a dummy-hash comparison so login timing does not reveal which emails exist
- **OWASP-minded details** — identical error messages for unknown user / wrong password, `x-powered-by` disabled, refuses to start in production without a secret

## Roles

| Endpoint | viewer | editor | admin |
|---|:-:|:-:|:-:|
| `GET /projects` | ✓ | ✓ | ✓ |
| `POST /projects` | | ✓ | ✓ |
| `DELETE /projects/:id` | | | ✓ |
| `GET /auth/me` | ✓ | ✓ | ✓ |
| `POST /auth/login` | public | public | public |

## Tech stack

TypeScript · NestJS 10 · @nestjs/jwt · bcryptjs · Jest · Supertest · GitHub Actions

## Run it

```bash
npm install
JWT_SECRET=change-me npm run start:dev
```

Demo users (in-memory, for local use only):

| Email | Password | Role |
|---|---|---|
| admin@example.com | Admin#Demo2025 | admin |
| editor@example.com | Editor#Demo2025 | editor |
| viewer@example.com | Viewer#Demo2025 | viewer |

```bash
TOKEN=$(curl -s localhost:3000/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"editor@example.com","password":"Editor#Demo2025"}' | jq -r .access_token)

curl -H "Authorization: Bearer $TOKEN" localhost:3000/projects
curl -X POST -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"Mobile app"}' localhost:3000/projects
```

## Project layout

```
src/
├── auth/
│   ├── auth.types.ts        Role, AuthUser, @Roles, @Public
│   ├── jwt-auth.guard.ts    authentication
│   ├── roles.guard.ts       authorization
│   ├── auth.service.ts      login + token issuing
│   ├── auth.controller.ts
│   └── users.service.ts     demo user store
├── projects/projects.controller.ts
├── app.module.ts
└── main.ts
```

## Tests

```bash
npm test
```

The e2e suite covers missing/tampered tokens, bad credentials, and allowed/forbidden actions for each role.
