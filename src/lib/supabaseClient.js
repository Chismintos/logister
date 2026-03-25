import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://zmrgmqbmqmxidbtexjba.supabase.co'
const supabaseKey = 'sb_publishable_lYAwRwyQUls-YBKaCBLPXQ_IXZaprSd'

export const supabase = createClient(supabaseUrl, supabaseKey)