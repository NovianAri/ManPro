
import { supabase } from '../lib/supabase';

export interface NewReadingLog {
  local_id: string;
  book_title: string;
  duration_minutes: number;
  pages_read: number;
  notes?: string;
  read_at?: string;
}

export async function saveReadingLog(log: NewReadingLog) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error('Silakan login sebelum menyimpan catatan membaca.');
  }

  const { data, error } = await supabase
    .from('reading_logs')
    .upsert(
      {
        user_id: user.id,
        local_id: log.local_id,
        book_title: log.book_title,
        duration_minutes: log.duration_minutes,
        pages_read: log.pages_read,
        notes: log.notes ?? null,
        read_at: log.read_at ?? new Date().toISOString(),
      },
      {
        onConflict: 'user_id,local_id',
      },
    )
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function getMyReadingLogs() {
  const { data, error } = await supabase
    .from('reading_logs')
    .select('*')
    .order('read_at', { ascending: false });

  if (error) throw error;

  return data;
}
