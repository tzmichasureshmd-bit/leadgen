const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function setup() {
  console.log('Setting up Supabase...');

  // Create users table via SQL
  const { error: tableError } = await supabase.rpc('exec_sql', {
    sql: `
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
    `
  });

  if (tableError) {
    console.log('Table may already exist or use SQL editor. Error:', tableError.message);
  }

  // Hash admin password
  const hash = bcrypt.hashSync('Dani@123', 10);

  // Insert admin user
  const { data, error } = await supabase
    .from('tzmicha_users')
    .upsert([{
      name: 'Admin',
      email: 'admin@tzmicha.com',
      password_hash: hash,
      role: 'admin',
      active: true
    }], { onConflict: 'email' });

  if (error) {
    console.log('Insert error:', error.message);
    console.log('\n--- MANUAL STEP NEEDED ---');
    console.log('Go to Supabase SQL Editor and run:');
    console.log(`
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

INSERT INTO tzmicha_users (name, email, password_hash, role, active)
VALUES ('Admin', 'admin@tzmicha.com', '${hash}', 'admin', true)
ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash;
    `);
  } else {
    console.log('✅ Admin user created successfully!');
    console.log('Email: admin@tzmicha.com');
    console.log('Password: Dani@123');
  }
}

setup();
