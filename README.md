<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:111827,100:7c3aed&height=220&section=header&text=SaaS%20API%20Starter&fontSize=42&fontColor=ffffff&fontAlignY=38&desc=Multi-tenant%20backend%20foundation%20for%20developers&descAlignY=60&descSize=16" alt="SaaS API Starter banner" width="100%" />

# SaaS API Starter

<img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&size=18&duration=3200&pause=900&color=7C3AED&center=true&vCenter=true&width=760&lines=Multi-tenant+SaaS+backend+starter;JWT+access%2Frefresh+with+rotation;Fail-closed+Prisma+tenancy" alt="Animated summary: multi-tenant SaaS backend starter, JWT rotation, and fail-closed Prisma tenancy" />

**A focused NestJS backend foundation for building, auditing, and extending multi-tenant SaaS products.**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Dev%20DB-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Jest](https://img.shields.io/badge/Jest-29-C21325?style=for-the-badge&logo=jest&logoColor=white)](https://jestjs.io/)
[![License](https://img.shields.io/badge/License-Apache--2.0-8B5CF6?style=for-the-badge)](LICENSE)

<sub><a href="#saas-api-starter">English</a> · <a href="#español">Español</a></sub>

</div>

> [!NOTE]
> This repository is a **verified development starter**, not a claim of production readiness. Production Docker packaging, CI/CD, deployment documentation, and additional operational hardening remain on the roadmap.

## What you get

- Host-aware tenant resolution for local subdomains and configured domains.
- Separate tenant and platform authentication flows with JWT access/refresh tokens.
- Refresh-token rotation, reuse detection, HttpOnly cookies, and login throttling.
- Fail-closed Prisma tenancy enforcement with an explicit platform bypass.
- A working tenant-scoped Clients module and read-only platform administration endpoints.
- Repeatable local PostgreSQL, migrations, seed data, Swagger, structured logging, and verification scripts.

## What this is not

This is not a complete SaaS product, a hosted service, or a production deployment package. Orders and tickets exist in the Prisma schema but are not exposed through the HTTP API. Billing, 2FA, SSO, advanced audit logging, soft deletes, enterprise observability, CI/CD, and production packaging are later work.

## Highlights

| Area | Included foundation |
| --- | --- |
| **Tenancy** | Host-based tenant resolution, request context, tenant matching, and fail-closed Prisma isolation. |
| **Authentication** | Tenant login plus separate root-host `SUPER_ADMIN` login. |
| **Session security** | Short-lived access tokens, persisted refresh tokens, rotation, reuse detection, and scoped HttpOnly cookies. |
| **Business surface** | Tenant-scoped Clients create, list, read, and update flows. |
| **Platform surface** | Read-only overview and tenant listing endpoints for platform administration. |
| **Developer experience** | Prisma 7, migrations, seed, Docker development database, Swagger/OpenAPI, Pino logging, and tests. |

## Current status

The starter's core tenant/platform authentication, host-based tenancy, fail-closed Prisma isolation, Clients module, platform read-only endpoints, local database workflow, and focused verification suites are implemented.

The current working tree has been verified with:

| Check | Result |
| --- | --- |
| `npm run build` | Passed |
| `npm run lint:check` | Passed |
| `npx prisma validate` | Passed |
| Unit tests | 7 suites / 27 tests |
| E2E tests | 1 test |
| Integration tests | 4 tests across 5 migrations |
| `docker compose config` | Passed |

These results validate the development starter's current core. They do not imply production readiness or completed deployment packaging.

## Quick start

### Requirements

- Node.js 20.19 or later.
- Docker and Docker Compose.
- A POSIX-compatible shell such as Git Bash or WSL for the commands below.

### Run locally

From a clean checkout:

```bash
npm ci
mkdir -p secrets
cp secrets.template/db_password.txt secrets/db_password.txt
cp .env.template .env
docker compose up -d
npm run prisma:migrate:deploy
npm run prisma:seed
npm run start:dev
```

The API runs at `http://localhost:3000`. The development PostgreSQL container is exposed at `localhost:5433`.

<details>
<summary><strong>Important local setup notes</strong></summary>

- `secrets/db_password.txt` must contain only the raw password value. Do not add `DATABASE_URL=`, quotes, or other configuration syntax.
- If you replace the template password, update the password in `DATABASE_URL` in `.env` to match it.
- `npm ci` runs the normal npm lifecycle scripts, including the repository's automatic `prisma generate` step.
- The build also generates Prisma Client through `prebuild`, so a separate manual generation step is normally unnecessary.
- Seed values come from the `SEED_*` variables in `.env`; treat the template values as local development placeholders.

</details>

## Configuration

The main configuration points are defined in [`.env.template`](.env.template):

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Runtime environment; normally `development` locally. |
| `PORT` | HTTP port; the template uses `3000`. |
| `DATABASE_URL` | PostgreSQL connection string; local Compose uses port `5433`. |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Signing secrets; use unique, high-entropy values outside local development. |
| `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL` | Access-token and refresh-token lifetimes. |
| `APP_ROOT_DOMAIN` | Root host accepted by platform routes in production. |
| `TRUST_PROXY` | Number of trusted proxy hops; keep `0` for direct local connections. |
| `AUTH_REFRESH_COOKIE_NAME` | Refresh cookie name; `rt` by default. |
| `AUTH_COOKIE_SECURE` / `AUTH_COOKIE_SAMESITE` | Refresh-cookie security behavior. |
| `CORS_ORIGINS` | Comma-separated allowed origins. |
| `SWAGGER_ENABLED` / `SWAGGER_PATH` | OpenAPI availability and path. |
| `SEED_*` | Local tenant, user, and starter-client values. |
| `LOG_LEVEL` / `LOG_TO_FILE` / `LOG_FILE` | Pino logging configuration. |

Typical local hosts:

| Surface | Host |
| --- | --- |
| Platform | `localhost:3000` |
| Tenant | `acme.localhost:3000` |

For a deployed tenant, configure the host or reverse proxy so the request host reaches the application correctly. Set `TRUST_PROXY` only for proxy hops you control.

## API surface

The application uses the global prefix `/api/v1`.

### Tenant authentication

Tenant authentication must use a tenant host such as `acme.localhost`.

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/auth/login` | Authenticate a tenant user and issue tokens. |
| `POST` | `/api/v1/auth/refresh` | Rotate a refresh token and issue a new access token. |
| `POST` | `/api/v1/auth/logout` | Revoke the current refresh token and clear the cookie. |

### Clients

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/clients` | Create a tenant-scoped client. |
| `GET` | `/api/v1/clients` | List tenant clients with supported query filters. |
| `GET` | `/api/v1/clients/:id` | Read one tenant client. |
| `PATCH` | `/api/v1/clients/:id` | Update one tenant client. |

There is intentionally no `DELETE /api/v1/clients/:id` route in the current starter.

### Platform administration

Platform routes require the configured root host, or `localhost` outside production.

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/platform/auth/login` | Authenticate a platform `SUPER_ADMIN`. |
| `POST` | `/api/v1/platform/auth/refresh` | Rotate a platform refresh token. |
| `POST` | `/api/v1/platform/auth/logout` | Revoke the current platform refresh token. |
| `GET` | `/api/v1/platform/overview` | Read platform-level counts and overview data. |
| `GET` | `/api/v1/platform/tenants` | List tenants for platform administration. |

### Operational endpoints

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Check database-backed application health. |
| `GET` | `/api/v1/say-hello` | Minimal application smoke-test endpoint. |
| `GET` | `/docs` | Swagger UI when `SWAGGER_ENABLED` is not disabled. |

## Architecture and tenancy model

The request flow is intentionally explicit:

1. Tenant middleware reads the request host and resolves a tenant.
2. Request context stores the tenant identity before authentication guards run.
3. Tenant JWTs carry tenant context and are checked against the request tenant.
4. The Prisma tenancy extension requires tenant context for tenant-scoped models and injects `tenantId` into reads and writes.
5. Platform routes are restricted to the root host and set an explicit platform bypass for platform-wide operations.

> [!IMPORTANT]
> This is application-level isolation in one PostgreSQL database and schema. It is not separate-database or separate-schema isolation. Host and reverse-proxy configuration are part of the trust boundary. The extension fails closed when a tenant-scoped operation has no tenant context, but it does not replace authorization, database permissions, or operational controls.

The Prisma schema contains future `Order` and `Ticket` models, but those modules are not exposed through the current HTTP API.

## Development and verification

Install dependencies and use the project scripts from the repository root:

```bash
npm ci
npm run start:dev
npm run build
npm run lint:check
npm run test:unit
npm run test:e2e
npm run test:int
npx prisma validate
npm run prisma:generate
docker compose config
```

The integration suite uses Docker/Testcontainers. `npm run lint` is the auto-fixing variant; use `npm run lint:check` for a read-only lint check.

## Roadmap

### Completed

- Tenant and platform authentication with access and refresh tokens.
- Refresh rotation, reuse detection, and login throttling.
- Host-based tenant resolution and root-host enforcement for platform routes.
- Fail-closed Prisma tenancy enforcement and cross-tenant isolation tests.
- Tenant-scoped Clients create/list/read/update flows.
- Platform overview and tenant listing.
- Health, Swagger, Pino logging, migrations, seed, and Docker development database.
- Unit, E2E, and integration verification paths.

### Next hardening

- Add a reusable resource-ownership guard for ID-based operations.
- Standardize response and error envelopes.
- Add robust pagination, sorting, and duplicate-resource error handling.
- Add token versioning, global logout, refresh-token cleanup, and richer security-event logging.
- Add soft-delete strategy, audit logging, and deeper health checks.
- Expand critical-flow coverage and verify migration status on a clean local volume.

### Production packaging still missing

These are separate packaging and operational deliverables, not implied by the current starter:

- Multi-stage production `Dockerfile`.
- CI/CD workflows for lint, tests, build, and migration policy.
- Deployment and environment-management documentation.
- Documented clean-volume migration-status verification.

### Future product and enterprise modules

- Orders and tickets as explicit product modules.
- Billing, plans, and payment integrations.
- 2FA, SSO, OAuth, and enterprise identity integrations.
- Advanced audit trails, tenant suspension, impersonation controls, and enterprise observability.

For the detailed planning documents, see [`docs/tasks/ROADMAP_PRODUCTION.md`](docs/tasks/ROADMAP_PRODUCTION.md), [`AUTH_TODO.md`](docs/tasks/AUTH_TODO.md), [`CLIENTS_TODO.md`](docs/tasks/CLIENTS_TODO.md), [`PLATFORM_TODO.md`](docs/tasks/PLATFORM_TODO.md), [`ORDERS_TODO.md`](docs/tasks/ORDERS_TODO.md), and [`TICKETS_TODO.md`](docs/tasks/TICKETS_TODO.md).

## Commercial and open-core model

The core in this repository is licensed under Apache-2.0 and may be used commercially. Enterprise and premium capabilities may be offered separately as modules, services, or a separate distribution.

Apache-2.0 does not require notifying the author merely because you use, modify, or redistribute the core. Maintainers may still be contacted for support, integrations, private features, or commercial agreements through the repository's available channels.

## Contributing

Contributions are welcome when they keep the starter focused and maintain tenant isolation. Before opening a change:

1. Check the existing code and documentation for an established pattern.
2. Keep changes scoped and document security or tenancy implications.
3. Run the relevant build, lint, Prisma, and test checks.
4. Open an issue or pull request with the problem, approach, and verification performed.

## Security reporting and support

Do not publish credentials, tokens, or exploitable details in a public issue. Use a private vulnerability-reporting feature if the repository host provides one. If it does not, contact the maintainers through an available private repository channel.

For usage questions, bug reports, and integration requests, open a focused issue with reproduction steps, expected behavior, actual behavior, and relevant environment details without including secrets.

## License

This core repository is available under the [Apache License 2.0](LICENSE).

Apache-2.0 does not grant trademark rights. Product names, logos, and enterprise offerings remain separate from the copyright and patent permissions granted by the license; this README does not add restrictions to the Apache-2.0-licensed core.

<details>
<summary><strong>Español</strong></summary>

<div align="center">

# SaaS API Starter

**Una base backend NestJS enfocada para construir, auditar y extender productos SaaS multi-tenant.**

<sub><a href="#saas-api-starter">English</a> · <a href="#español">Español</a></sub>

</div>

## Español

> [!NOTE]
> Este repositorio es un **starter de desarrollo verificado**, no una afirmación de preparación para producción. El empaquetado Docker de producción, CI/CD, la documentación de despliegue y el hardening operativo adicional siguen en el roadmap.

## Qué incluye

- Resolución de tenants basada en host para subdominios locales y dominios configurados.
- Flujos separados de autenticación de tenant y plataforma con tokens JWT de acceso y refresh.
- Rotación de refresh tokens, detección de reuse, cookies HttpOnly y throttling de login.
- Aislamiento de tenancy en Prisma con fail-closed y bypass explícito para plataforma.
- Un módulo Clients funcional, limitado al tenant, y endpoints de administración de plataforma de solo lectura.
- PostgreSQL local reproducible, migraciones, seed, Swagger, logging estructurado y scripts de verificación.

## Qué no es

No es un producto SaaS completo, un servicio hospedado ni un paquete de despliegue productivo. Orders y tickets existen en el schema de Prisma, pero no están expuestos en la API HTTP. Billing, 2FA, SSO, auditoría avanzada, soft deletes, observabilidad enterprise, CI/CD y el empaquetado de producción quedan para etapas posteriores.

## Aspectos destacados

| Área | Base incluida |
| --- | --- |
| **Tenancy** | Resolución por host, contexto de request, verificación de tenant y aislamiento fail-closed en Prisma. |
| **Autenticación** | Login de tenant y login separado de `SUPER_ADMIN` restringido al host raíz. |
| **Seguridad de sesión** | Tokens de acceso de corta duración, refresh tokens persistidos, rotación, detección de reuse y cookies HttpOnly con path controlado. |
| **Superficie de negocio** | Flujos de creación, listado, lectura y actualización de Clients por tenant. |
| **Superficie de plataforma** | Endpoints de solo lectura para overview y listado de tenants. |
| **Experiencia de desarrollo** | Prisma 7, migraciones, seed, base PostgreSQL de desarrollo con Docker, Swagger/OpenAPI, logging Pino y tests. |

## Estado actual

El core de autenticación tenant/plataforma, tenancy basado en host, aislamiento fail-closed en Prisma, módulo Clients, endpoints de plataforma de solo lectura, flujo de base local y suites de verificación enfocadas están implementados.

El working tree actual fue verificado con:

| Verificación | Resultado |
| --- | --- |
| `npm run build` | Correcto |
| `npm run lint:check` | Correcto |
| `npx prisma validate` | Correcto |
| Tests unitarios | 7 suites / 27 tests |
| Tests E2E | 1 test |
| Tests de integración | 4 tests sobre 5 migraciones |
| `docker compose config` | Correcto |

Estos resultados validan el core del starter de desarrollo actual. No implican preparación para producción ni empaquetado de despliegue terminado.

## Inicio rápido

### Requisitos

- Node.js 20.19 o posterior.
- Docker y Docker Compose.
- Un shell compatible con POSIX, como Git Bash o WSL, para los comandos siguientes.

### Ejecutar localmente

Desde un checkout limpio:

```bash
npm ci
mkdir -p secrets
cp secrets.template/db_password.txt secrets/db_password.txt
cp .env.template .env
docker compose up -d
npm run prisma:migrate:deploy
npm run prisma:seed
npm run start:dev
```

La API corre en `http://localhost:3000`. El contenedor PostgreSQL de desarrollo se expone en `localhost:5433`.

<details>
<summary><strong>Notas importantes de configuración local</strong></summary>

- `secrets/db_password.txt` debe contener únicamente el valor raw de la contraseña. No agregue `DATABASE_URL=`, comillas ni otra sintaxis de configuración.
- Si reemplaza la contraseña de template, actualice la contraseña de `DATABASE_URL` en `.env` para que coincida.
- `npm ci` ejecuta los lifecycle scripts normales de npm, incluido el `prisma generate` automático del repositorio.
- El build también genera Prisma Client mediante `prebuild`, por lo que normalmente no hace falta ejecutarlo manualmente.
- Los valores del seed provienen de las variables `SEED_*` de `.env`; trate los valores del template como placeholders de desarrollo local.

</details>

## Configuración

Los puntos principales están definidos en [`.env.template`](.env.template):

| Variable | Propósito |
| --- | --- |
| `NODE_ENV` | Entorno de ejecución; normalmente `development` en local. |
| `PORT` | Puerto HTTP; el template usa `3000`. |
| `DATABASE_URL` | Connection string de PostgreSQL; Compose local usa el puerto `5433`. |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Secretos de firma; use valores únicos y de alta entropía fuera de desarrollo local. |
| `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL` | Duración de access tokens y refresh tokens. |
| `APP_ROOT_DOMAIN` | Host raíz aceptado por las rutas de plataforma en producción. |
| `TRUST_PROXY` | Cantidad de saltos de proxy confiables; manténgalo en `0` para conexiones locales directas. |
| `AUTH_REFRESH_COOKIE_NAME` | Nombre de la cookie de refresh; `rt` por defecto. |
| `AUTH_COOKIE_SECURE` / `AUTH_COOKIE_SAMESITE` | Comportamiento de seguridad de la cookie de refresh. |
| `CORS_ORIGINS` | Orígenes permitidos separados por comas. |
| `SWAGGER_ENABLED` / `SWAGGER_PATH` | Disponibilidad y ruta de OpenAPI. |
| `SEED_*` | Valores locales de tenant, usuarios y starter client. |
| `LOG_LEVEL` / `LOG_TO_FILE` / `LOG_FILE` | Configuración del logging Pino. |

Hosts locales habituales:

| Superficie | Host |
| --- | --- |
| Plataforma | `localhost:3000` |
| Tenant | `acme.localhost:3000` |

Para un tenant desplegado, configure el host o reverse proxy para que el host de la request llegue correctamente a la aplicación. Defina `TRUST_PROXY` únicamente para saltos de proxy bajo su control.

## Superficie de la API

La aplicación usa el prefijo global `/api/v1`.

### Autenticación de tenant

La autenticación de tenant debe usar un host de tenant como `acme.localhost`.

| Método | Ruta | Propósito |
| --- | --- | --- |
| `POST` | `/api/v1/auth/login` | Autenticar un usuario del tenant y emitir tokens. |
| `POST` | `/api/v1/auth/refresh` | Rotar un refresh token y emitir un nuevo access token. |
| `POST` | `/api/v1/auth/logout` | Revocar el refresh token actual y limpiar la cookie. |

### Clients

| Método | Ruta | Propósito |
| --- | --- | --- |
| `POST` | `/api/v1/clients` | Crear un client asociado al tenant. |
| `GET` | `/api/v1/clients` | Listar clients del tenant con los filtros soportados. |
| `GET` | `/api/v1/clients/:id` | Leer un client del tenant. |
| `PATCH` | `/api/v1/clients/:id` | Actualizar un client del tenant. |

El starter actual no expone intencionalmente la ruta `DELETE /api/v1/clients/:id`.

### Administración de plataforma

Las rutas de plataforma requieren el host raíz configurado o `localhost` fuera de producción.

| Método | Ruta | Propósito |
| --- | --- | --- |
| `POST` | `/api/v1/platform/auth/login` | Autenticar un `SUPER_ADMIN` de plataforma. |
| `POST` | `/api/v1/platform/auth/refresh` | Rotar un refresh token de plataforma. |
| `POST` | `/api/v1/platform/auth/logout` | Revocar el refresh token actual de plataforma. |
| `GET` | `/api/v1/platform/overview` | Leer conteos y datos de overview de plataforma. |
| `GET` | `/api/v1/platform/tenants` | Listar tenants para administración de plataforma. |

### Endpoints operativos

| Método | Ruta | Propósito |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Verificar la salud de la aplicación respaldada por la base de datos. |
| `GET` | `/api/v1/say-hello` | Endpoint mínimo de smoke test de la aplicación. |
| `GET` | `/docs` | Swagger UI cuando `SWAGGER_ENABLED` no está deshabilitado. |

## Arquitectura y modelo de tenancy

El flujo de request es deliberadamente explícito:

1. El middleware de tenant lee el host de la request y resuelve un tenant.
2. El contexto de request guarda la identidad del tenant antes de ejecutar los guards de autenticación.
3. Los JWT de tenant contienen el contexto del tenant y se comparan con el tenant de la request.
4. La extensión de tenancy de Prisma exige contexto para los modelos asociados a tenant e inyecta `tenantId` en lecturas y escrituras.
5. Las rutas de plataforma están restringidas al host raíz y establecen un bypass explícito para operaciones globales.

> [!IMPORTANT]
> Es aislamiento a nivel aplicación dentro de una única base y schema PostgreSQL. No es aislamiento mediante bases o schemas separados. La configuración correcta del host y del reverse proxy forma parte del trust boundary. La extensión falla closed cuando una operación de tenant no tiene contexto, pero no reemplaza autorización, permisos de base de datos ni controles operativos.

El schema de Prisma contiene los modelos futuros `Order` y `Ticket`, pero esos módulos no están expuestos por la API HTTP actual.

## Desarrollo y verificación

Instale las dependencias y use los scripts desde la raíz del repositorio:

```bash
npm ci
npm run start:dev
npm run build
npm run lint:check
npm run test:unit
npm run test:e2e
npm run test:int
npx prisma validate
npm run prisma:generate
docker compose config
```

La suite de integración usa Docker/Testcontainers. `npm run lint` es la variante que corrige automáticamente; use `npm run lint:check` para una verificación de lint de solo lectura.

## Roadmap

### Completado

- Autenticación de tenant y plataforma con access tokens y refresh tokens.
- Rotación de refresh, detección de reuse y throttling de login.
- Resolución de tenant por host y enforcement del host raíz para rutas de plataforma.
- Enforcement fail-closed de tenancy en Prisma y tests de aislamiento cross-tenant.
- Flujos de creación, listado, lectura y actualización de Clients por tenant.
- Overview y listado de tenants de plataforma.
- Health, Swagger, logging Pino, migraciones, seed y base PostgreSQL de desarrollo con Docker.
- Caminos de verificación unitarios, E2E y de integración.

### Próximo hardening

- Agregar un guard reutilizable de ownership para operaciones por ID.
- Estandarizar envelopes de respuesta y error.
- Agregar paginación, ordenamiento y manejo robusto de errores de recursos duplicados.
- Agregar versionado de tokens, logout global, limpieza de refresh tokens y logging más completo de eventos de seguridad.
- Agregar estrategia de soft delete, auditoría y health checks más profundos.
- Ampliar la cobertura de flujos críticos y verificar el estado de migraciones en un volumen local limpio.

### Empaquetado de producción pendiente

Son entregables separados de empaquetado y operación, no capacidades implícitas del starter actual:

- `Dockerfile` multi-stage de producción.
- Workflows de CI/CD para lint, tests, build y política de migraciones.
- Documentación de despliegue y gestión de entornos.
- Verificación documentada del estado de migraciones en un volumen limpio.

### Módulos futuros de producto y enterprise

- Orders y tickets como módulos de producto explícitos.
- Billing, planes e integraciones de pagos.
- 2FA, SSO, OAuth e integraciones de identidad enterprise.
- Auditoría avanzada, suspensión de tenants, controles de impersonation y observabilidad enterprise.

Para ver la planificación detallada, consulte [`docs/tasks/ROADMAP_PRODUCTION.md`](docs/tasks/ROADMAP_PRODUCTION.md), [`AUTH_TODO.md`](docs/tasks/AUTH_TODO.md), [`CLIENTS_TODO.md`](docs/tasks/CLIENTS_TODO.md), [`PLATFORM_TODO.md`](docs/tasks/PLATFORM_TODO.md), [`ORDERS_TODO.md`](docs/tasks/ORDERS_TODO.md) y [`TICKETS_TODO.md`](docs/tasks/TICKETS_TODO.md).

## Modelo comercial y open-core

El core de este repositorio está licenciado bajo Apache-2.0 y puede utilizarse comercialmente. Las capacidades enterprise y premium pueden ofrecerse por separado como módulos, servicios o una distribución independiente.

Apache-2.0 no exige notificar al autor únicamente por usar, modificar o redistribuir el core. De todos modos, los maintainers pueden ser contactados para soporte, integraciones, funcionalidades privadas o acuerdos comerciales mediante los canales disponibles del repositorio.

## Contribuir

Las contribuciones son bienvenidas cuando mantienen el foco del starter y el aislamiento de tenants. Antes de abrir un cambio:

1. Revise el código y la documentación existentes para seguir los patrones establecidos.
2. Mantenga el cambio acotado y documente sus implicancias de seguridad o tenancy.
3. Ejecute las verificaciones relevantes de build, lint, Prisma y tests.
4. Abra un issue o pull request con el problema, el enfoque y la verificación realizada.

## Reporte de seguridad y soporte

No publique credenciales, tokens ni detalles explotables en un issue público. Use una funcionalidad privada de reporte de vulnerabilidades si el hosting del repositorio la ofrece. Si no existe, contacte a los maintainers mediante un canal privado disponible del repositorio.

Para consultas de uso, reportes de bugs y solicitudes de integración, abra un issue enfocado con pasos de reproducción, comportamiento esperado, comportamiento actual y los detalles relevantes del entorno, sin incluir secretos.

## Licencia

Este repositorio core está disponible bajo la [Apache License 2.0](LICENSE).

Apache-2.0 no concede derechos de marca. Los nombres de producto, logos y ofertas enterprise permanecen separados de los permisos de copyright y patentes otorgados por la licencia; este README no agrega restricciones al core licenciado bajo Apache-2.0.

</details>
