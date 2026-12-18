import { createClient } from '@supabase/supabase-js';
import { supabase as mock } from './mockSupabase.js';

// VITE_DEMO=1 → datos ficticios en memoria (solo para grabar vídeos/GIFs del pitch)
export const supabase = import.meta.env.VITE_DEMO === '1'
  ? mock
  : createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
