This module namespace is reserved.

Token lifecycle logic currently lives inside the `auth` module through:
- `auth.service.js`
- `auth.validation.js`
- `session.model.js`

Create a dedicated `tokens` domain only if access tokens, refresh tokens, API
keys, or verification tokens need to be managed as separate first-class
resources.
