# Duck Dubbelcheck

Telefooncamera en collectiebeheer voor een gezamenlijke Donald Duck-verzameling.

## Render

- Runtime: Node.js 22 of nieuwer
- Build: `npm ci && npm run build`
- Start: `npm start`
- HTTP health check: `/health`
- De app bindt aan `0.0.0.0` en gebruikt `PORT`.

Zet de volgende configuratie in Render: `DATABASE_URL`, `LOGIN_USERNAME`, `LOGIN_PASSWORD_HASH`, `LOGIN_PASSWORD_SALT`, `SESSION_SECRET`.
Het wachtwoord wordt met PBKDF2-SHA256 gehasht. Sessiecookies zijn ondertekend, Secure en HttpOnly.
De bestaande tabel staat in `schema.sql`. Er worden bij opstarten geen migraties uitgevoerd.

## Controleren

`npm ci`, `npm run build`, `npm test`.
