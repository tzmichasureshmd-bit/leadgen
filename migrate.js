const { Client } = require('pg');
const bcrypt = require('bcryptjs');

const hash = bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'Admin@123', 10);

const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function migrate() {
  try {
    await client.connect();
    console.log('Connected to Supabase!');

    await client.query(`
      CREATE TABLE IF NOT EXISTS tzmicha_users (
        id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
        name text NOT NULL,
        email text UNIQUE NOT NULL,
        password_hash text NOT NULL,
        role text DEFAULT 'user',
        active boolean DEFAULT true,
        created_at timestamptz DEFAULT now(),
        updated_at timestamptz DEFAULT now()
      );
      ALTER TABLE tzmicha_users ENABLE ROW LEVEL SECURITY;
      DROP POLICY IF EXISTS allow_service_role ON tzmicha_users;
      CREATE POLICY allow_service_role ON tzmicha_users USING (true) WITH CHECK (true);
      GRANT ALL ON tzmicha_users TO service_role;
      GRANT ALL ON tzmicha_users TO postgres;
    `);
    console.log('Table created!');

    await client.query(
      `INSERT INTO tzmicha_users (name, email, password_hash, role, active)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
      ['Admin', process.env.ADMIN_EMAIL || 'admin@tzmichasolutions.com', hash, 'admin', true]
    );
    console.log('Admin user created!');

  } catch (e) {
    console.error('ERROR: ' + e.message);
  } finally {
    await client.end();
  }
}

migrate();
