# Starter authentication smoke test

## 1. Run the official seed

```bash
npm run prisma:seed
```

## 2. Tenant login

Send this request to the tenant host:

```text
POST http://acme.localhost:3000/api/v1/auth/login
```

```json
{
  "email": "admin@acme.com",
  "password": "admin123"
}
```

The response contains an `accessToken` and sets an HttpOnly `rt` cookie.

## 3. Tenant refresh

```text
POST http://acme.localhost:3000/api/v1/auth/refresh
```

Send the `rt` cookie. A request body is not required when the cookie is present.

## 4. Tenant logout

```text
POST http://acme.localhost:3000/api/v1/auth/logout
```

The refresh token is revoked and the cookie is cleared.

## 5. Platform login

```text
POST http://localhost:3000/api/v1/platform/auth/login
```

```json
{
  "email": "root@platform.com",
  "password": "Root123!"
}
```

Platform routes accept the root host only. A tenant subdomain is rejected.

## Notes

- Keep `AUTH_COOKIE_SECURE=false` for local HTTP development.
- Tenant resolution comes from the host, never from the request body.
- Tenant refresh cookies use `/api/v1/auth`.
- Platform refresh cookies use `/api/v1/platform/auth`.
