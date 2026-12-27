import { createClient } from '@supabase/supabase-js';

// Cliente del navegador: clave pública, solo lectura
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
);