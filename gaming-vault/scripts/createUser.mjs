import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
// The service-role key bypasses Row Level Security. Never give it a VITE_ prefix:
// Vite embeds VITE_* variables in the browser bundle. Use it only in server-side scripts like this one.
const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.');
  console.error('Set them in a local, Git-ignored .env file or in your shell. Never commit them.');
  process.exit(1);
}

const email = process.argv[2];
const password = process.argv[3];
const fullName = process.argv[4] || 'Test User';

if (!email || !password) {
  console.error('Usage: node createUser.mjs <email> <password> [Full Name]');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE);

async function run() {
  try {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { full_name: fullName },
      email_confirm: true
    });

    if (error) {
      console.error('Error creating user:', error);
      process.exit(1);
    }

    console.log('User created and confirmed:', data);
  } catch (err) {
    console.error('Unexpected error:', err);
    process.exit(1);
  }
}

run();
