import { supabase } from '../lib/supabase';

export interface FriendProfile {
  id: string;
  username: string | null;
  display_name: string;
  avatar_url: string | null;
  bio?: string | null;
}

export interface FriendRequestRecord {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  profile: FriendProfile;
}

export interface FriendOverview {
  friends: FriendRequestRecord[];
  incoming: FriendRequestRecord[];
  outgoing: FriendRequestRecord[];
}

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Silakan login untuk menggunakan fitur pertemanan.');
  return data.user.id;
}

async function profilesByIds(ids: string[]): Promise<Map<string, FriendProfile>> {
  if (!ids.length) return new Map();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_url, bio')
    .in('id', [...new Set(ids)]);
  if (error) throw error;
  return new Map((data ?? []).map((profile) => [profile.id, profile as FriendProfile]));
}

export const friendService = {
  async ensureMyProfile(): Promise<FriendProfile> {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (!data.user) throw new Error('Silakan login terlebih dahulu.');

    const user = data.user;
    const displayName = String(
      user.user_metadata?.display_name || user.email?.split('@')[0] || 'Pembaca RumaBaca',
    );
    const username = String(
      user.user_metadata?.username || user.email?.split('@')[0] || `pembaca_${user.id.slice(0, 8)}`,
    ).toLowerCase().replace(/[^a-z0-9_]/g, '') || `pembaca_${user.id.slice(0, 8)}`;

    const { error: upsertError } = await supabase.from('profiles').upsert(
      { id: user.id, display_name: displayName, username },
      { onConflict: 'id', ignoreDuplicates: true },
    );
    if (upsertError) throw upsertError;

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, username, display_name, avatar_url, bio')
      .eq('id', user.id)
      .single();
    if (profileError) throw profileError;
    return profile as FriendProfile;
  },

  async searchUsers(query: string): Promise<FriendProfile[]> {
    const userId = await getCurrentUserId();
    const normalized = query.trim().replace(/[,%()]/g, ' ');
    if (normalized.length < 2) return [];

    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, display_name, avatar_url, bio')
      .neq('id', userId)
      .or(`display_name.ilike.%${normalized}%,username.ilike.%${normalized}%`)
      .order('display_name')
      .limit(20);
    if (error) throw error;
    return (data ?? []) as FriendProfile[];
  },

  async getOverview(): Promise<FriendOverview> {
    const userId = await getCurrentUserId();
    const { data, error } = await supabase
      .from('friend_requests')
      .select('id, requester_id, addressee_id, status, created_at')
      .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
      .order('created_at', { ascending: false });
    if (error) throw error;

    const rows = data ?? [];
    const otherIds = rows.map((row) => row.requester_id === userId ? row.addressee_id : row.requester_id);
    const profiles = await profilesByIds(otherIds);

    const withProfiles: FriendRequestRecord[] = [];
    rows.forEach((row) => {
      const otherId = row.requester_id === userId ? row.addressee_id : row.requester_id;
      const profile = profiles.get(otherId);
      if (profile) withProfiles.push({ ...row, profile } as FriendRequestRecord);
    });

    return {
      friends: withProfiles.filter((row) => row.status === 'accepted'),
      incoming: withProfiles.filter((row) => row.status === 'pending' && row.addressee_id === userId),
      outgoing: withProfiles.filter((row) => row.status === 'pending' && row.requester_id === userId),
    };
  },

  async sendRequest(targetUserId: string): Promise<void> {
    const userId = await getCurrentUserId();
    if (targetUserId === userId) throw new Error('Kamu tidak bisa menambahkan akun sendiri.');

    const { data: existing, error: lookupError } = await supabase
      .from('friend_requests')
      .select('id, status, requester_id, addressee_id')
      .or(`and(requester_id.eq.${userId},addressee_id.eq.${targetUserId}),and(requester_id.eq.${targetUserId},addressee_id.eq.${userId})`)
      .limit(1);
    if (lookupError) throw lookupError;

    const prior = existing?.[0];
    if (prior?.status === 'accepted') throw new Error('Kalian sudah berteman.');
    if (prior?.status === 'pending') {
      if (prior.addressee_id === userId) throw new Error('Pengguna ini sudah mengirim permintaan. Periksa tab Permintaan.');
      throw new Error('Permintaan pertemanan sudah dikirim.');
    }
    if (prior?.status === 'rejected') {
      if (prior.requester_id !== userId) {
        throw new Error('Permintaan sebelumnya ditolak oleh pengguna tersebut.');
      }
      const { error: deleteError } = await supabase.from('friend_requests').delete().eq('id', prior.id);
      if (deleteError) throw deleteError;
    }

    const { error } = await supabase.from('friend_requests').insert({
      requester_id: userId,
      addressee_id: targetUserId,
      status: 'pending',
    });
    if (error) throw error;
  },

  async respondToRequest(requestId: string, accept: boolean): Promise<void> {
    const userId = await getCurrentUserId();
    const { error } = await supabase
      .from('friend_requests')
      .update({ status: accept ? 'accepted' : 'rejected' })
      .eq('id', requestId)
      .eq('addressee_id', userId)
      .eq('status', 'pending');
    if (error) throw error;
  },

  async removeFriend(requestId: string): Promise<void> {
    const userId = await getCurrentUserId();
    const { error } = await supabase
      .from('friend_requests')
      .delete()
      .eq('id', requestId)
      .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`);
    if (error) throw error;
  },
};
