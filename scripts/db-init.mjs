import { createClient } from '@libsql/client';
import { readFileSync, mkdirSync } from 'node:fs';

const url = process.env.TURSO_DATABASE_URL ?? 'file:./data/app.db';
if (url.startsWith('file:')) mkdirSync('./data', { recursive: true });

const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
await client.executeMultiple(readFileSync('./src/lib/schema.sql', 'utf8'));
console.log('схема применена:', url);
