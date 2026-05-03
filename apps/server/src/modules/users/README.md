This directory is kept only as a legacy namespace marker.

The active user domain lives in:
- `../user/user.model.js`
- `../user/user.service.js`
- `../user/user.routes.js`

Do not introduce new code here. Prefer the singular `user` module and remove
this namespace entirely in a future cleanup migration if no external tooling
depends on it.
