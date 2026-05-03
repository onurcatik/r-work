# Database Layer

Marketplace seed verileri `src/database/seed-data.js` içinde, test odakli fixture payload'lari ise
`src/database/test-fixtures.js` içinde tutulur.

Bu dosyalar otomatik insert calistirmaz; servis, migration veya seed script tarafinda kullanilmak uzere
uretilmis source-of-truth veri iskeletidir.

