# Platform authentication smoke test

## Endpoint

```text
POST http://localhost:3000/api/v1/platform/auth/login
```

## Body

```json
{
  "email": "root@platform.com",
  "password": "Root123!"
}
```

## Expected result

- Status `201`.
- Response body contains `accessToken`.
- Response sets an HttpOnly `rt` cookie.

The same platform endpoints are available for refresh and logout:

```text
POST http://localhost:3000/api/v1/platform/auth/refresh
POST http://localhost:3000/api/v1/platform/auth/logout
```

Requests sent with `acme.localhost` or another tenant host must be rejected.
