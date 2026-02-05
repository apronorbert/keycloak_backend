# Keycloak + NestJS backend (SSO + admin API)

Ez a projekt egy egyszeru, emberileg atlathato NestJS backend, amely:
- Keycloak SSO-t kezel (Authorization Code flow).
- Hagyomanyos user/pass bejelentkezest ad (Password grant).
- Keycloak admin API-val kliens/role/csoport kezelesi endpointokat nyujt.
- Role es csoportalapu endpoint vedelemmel peldat is ad.

## Gyors inditas

1. Masold a `C:\Users\apron\keycloak_backend\.env.example` fajlt `.env`-re, es toltsd ki.
2. Telepitsd a fuggosegeket:

```bash
npm install
```

3. Inditas:

```bash
npm run start:dev
```

Swagger: `http://localhost:3000/docs`

## Kotelezo .env kulcsok

- `KEYCLOAK_BASE_URL` pelda: `http://localhost:8080`
- `KEYCLOAK_REALM` pelda: `my-realm`
- `KEYCLOAK_CLIENT_ID` pelda: `my-app`
- `KEYCLOAK_CLIENT_SECRET` (ha confidential a kliens)
- `KEYCLOAK_REDIRECT_URI` pelda: `http://localhost:3000/auth/sso/callback`
- `KEYCLOAK_ADMIN_CLIENT_ID`
- `KEYCLOAK_ADMIN_CLIENT_SECRET`

Opcionális:
- `KEYCLOAK_ADMIN_REALM` (alapertelmezett: `KEYCLOAK_REALM`)
- `KEYCLOAK_AUDIENCE` (ha ellenorzod az audience-t)
- `CORS_ORIGIN` (vesszovel elvalasztva)
- `SWAGGER_ENABLED` (true vagy false)

## Auth endpointok

- `POST /auth/login`
  - Body: `{ "username": "...", "password": "..." }`
  - Tokeneket ad vissza (access + refresh).

- `GET /auth/sso/login`
  - Redirectel Keycloak login oldalra.
  - Opcionális query: `redirect_uri=...`

- `GET /auth/sso/callback`
  - Keycloak visszahivas, `code` es `state` alapjan token csere.

- `POST /auth/refresh`
  - Body: `{ "refresh_token": "..." }`

- `GET /auth/me`
  - Protected, visszaadja a JWT payloadot.

## Admin endpointok (role: admin szukseges)

Felhasznalo keresese:
- `GET /admin/users/search?query=...&max=20`

Csoportok:
- `POST /admin/groups`
  - Body: `{ "name": "managers", "parentGroupName": "parent" }`
- `GET /admin/groups?search=...`
- `POST /admin/groups/assign`
  - Body: `{ "usernameOrEmail": "user", "groupName": "managers" }`

Role-ok:
- `POST /admin/roles`
  - Body: `{ "name": "admin", "description": "..." }`
- `GET /admin/roles?search=...`
- `POST /admin/roles/assign`
  - Body: `{ "usernameOrEmail": "user", "roleName": "admin" }`

Kliens kezeles:
- `POST /admin/clients`
  - Body: `{ "clientId": "my-app", "redirectUris": ["http://localhost:3000/*"] }`
- `GET /admin/clients/:clientId`
- `PUT /admin/clients/:clientId`

## Vedett endpoint peldak

- `GET /protected/role-only` -> `@Roles('admin')`
- `GET /protected/group-only` -> `@Groups('managers')`
- `GET /protected/role-and-group` -> mindkettot ellenorzi

## Management endpointok (Swaggerban csoportositva)

Felhasznalok:
- `POST /users`
- `GET /users?username=&email=`
- `GET /users/{userId}`
- `DELETE /users/{userId}`
- `PUT /users/{userId}/reset-password`
- `PUT /users/{userId}/groups/{groupId}`
- `DELETE /users/{userId}/groups/{groupId}`
- `POST /users/{userId}/role-mappings/realm`
- `DELETE /users/{userId}/role-mappings/realm`
- `POST /users/{userId}/role-mappings/clients/{clientUuid}`
- `DELETE /users/{userId}/role-mappings/clients/{clientUuid}`

Csoportok:
- `POST /groups`
- `GET /groups`
- `DELETE /groups/{groupId}`
- `GET /groups/{groupId}/members`
- `POST /groups/{groupId}/role-mappings/realm`
- `DELETE /groups/{groupId}/role-mappings/realm`

Role-ok:
- `POST /roles`
- `GET /roles`
- `GET /roles/{roleName}`
- `DELETE /roles/{roleName}`
- `GET /roles/{roleName}/users`
- `POST /roles/{roleName}/composites`
- `GET /roles/{roleName}/composites`

Clientek:
- `POST /clients`
- `GET /clients`
- `GET /clients?clientId=my-client`
- `DELETE /clients/{clientUuid}`
- `GET /clients/{clientUuid}/client-secret`
- `POST /clients/{clientUuid}/roles` (Body: `{ "roleName": "..." }`)
- `DELETE /clients/{clientUuid}/roles/{roleName}`
- `GET /clients/{clientUuid}/roles/{roleName}/users`

Egyeb:
- `GET /`
- `GET /events`
- `GET /health` (public ping)

## Megjegyzesek

- A SSO `state` in-memory map-ben van tarolva (egypeldanyos futashoz jo). 
  Tobb instance eseten erdemes Redisre atallitani.
- A role ellenorzes realm role es kliens role halmazbol is dolgozik.
- A csoport ellenorzes Keycloak `groups` claim alapjan tortenik.
