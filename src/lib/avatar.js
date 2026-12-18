import { supabase } from './supabase.js';

// Reduce la imagen a 640x640 (recorte cuadrado centrado) y la sube a Storage.
async function toSquareJpeg(file, size = 640) {
  const bmp = await createImageBitmap(file).catch(() => null);
  const img = bmp ?? await new Promise((res, rej) => {
    const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file);
  });
  const w = img.width, h = img.height, s = Math.min(w, h);
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  c.getContext('2d').drawImage(img, (w - s) / 2, (h - s) / 2, s, s, 0, 0, size, size);
  return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.85));
}

export async function uploadAvatar(userId, file) {
  const blob = await toSquareJpeg(file);
  const path = `${userId}/avatar.jpg`;
  const { error } = await supabase.storage.from('avatars').upload(path, blob, { upsert: true, contentType: 'image/jpeg' });
  if (error) throw error;
  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  const url = `${data.publicUrl}?v=${Date.now()}`;
  await saveAvatarUrl(userId, url);
  return url;
}

export async function removeAvatar(userId) {
  await supabase.storage.from('avatars').remove([`${userId}/avatar.jpg`]);
  await saveAvatarUrl(userId, null);
}

async function saveAvatarUrl(userId, url) {
  const { error } = await supabase.auth.updateUser({ data: { avatar_url: url } });
  if (error) throw error;
  await supabase.from('members').update({ avatar_url: url }).eq('user_id', userId);
}
