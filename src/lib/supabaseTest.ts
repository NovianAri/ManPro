
import { supabase } from './supabase';

async function testSupabaseConnection() {
  const { error } = await supabase.auth.getSession();

  if (error) {
    console.error('Tes Supabase gagal:', error.message);
    document.body.insertAdjacentHTML(
      'beforeend',
      '<p style="color:red">Tes Supabase gagal. Periksa Console.</p>'
    );
    return;
  }

  console.log('Supabase client berhasil diinisialisasi.');
  document.body.insertAdjacentHTML(
    'beforeend',
    '<p style="color:green">Klien Supabase siap digunakan.</p>'
  );
}

testSupabaseConnection();
