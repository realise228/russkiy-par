import { createClient } from '@libsql/client';

const url = process.env.TURSO_DATABASE_URL ?? 'file:./data/app.db';
const authToken = process.env.TURSO_AUTH_TOKEN;

export const client = createClient({ url, authToken });

export const db = {
  prepare(sql: string) {
    return {
      async get(...args: any[]) {
        const res = await client.execute({ sql, args });
        return (res.rows[0] as any) ?? null;
      },
      async all(...args: any[]) {
        const res = await client.execute({ sql, args });
        return res.rows as any[];
      },
      async run(...args: any[]) {
        return client.execute({ sql, args });
      }
    };
  },
  async exec(sql: string) {
    await client.executeMultiple(sql);
  }
};

export default db;
