import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://leokjwktxazhuqyzydes.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_xfSjt5w3M187NrkNICmRbg_hyBBgwDb';

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);