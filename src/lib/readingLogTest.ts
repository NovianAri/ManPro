
import { supabase } from './supabase';

export async function testReadingLogDatabase() {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error('Silakan login sebelum menguji database.');
  }

  const { data, error } = await supabase
    .from('reading_logs')
    .select('id, book_title')
    .limit(1);

  if (error) throw error;

  return {
    userEmail: user.email,
    readable: true,
    existingRows: data.length,
  };
}
