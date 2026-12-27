import { createClient } from '@libsql/client';
import bcrypt from 'bcryptjs';
const c = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
const pass = process.argv[2];
const email = process.argv[3] ?? process.env.ADMIN_EMAIL;
if (!pass) { console.error('использование: node scripts/set-admin.mjs <пароль>'); process.exit(1); }
const hash = await bcrypt.hash(pass, 10);
const r = await c.execute({ sql: 'update users set password_hash = ? where email = ?', args: [hash, email] });
console.log('обновлено строк:', r.rowsAffected, 'для', email);
