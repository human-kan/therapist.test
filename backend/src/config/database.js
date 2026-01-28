import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

// Supabase client configuration
const supabaseUrl = process.env.SUPABASE_URL
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('✗ Missing Supabase configuration')
    console.error('Please ensure SUPABASE_URL and SUPABASE_ANON_KEY are set in .env')
    process.exit(-1)
}

// Public client (for student operations)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Admin client (for admin operations with elevated privileges)
export const supabaseAdmin = supabaseServiceKey
    ? createClient(supabaseUrl, supabaseServiceKey)
    : supabase

console.log('✓ Supabase client initialized')
console.log(`✓ Connected to: ${supabaseUrl}`)

// Default export for backward compatibility
export default supabase
