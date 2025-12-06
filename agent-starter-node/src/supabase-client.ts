import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { SupabaseConfig } from './types';

let supabaseClient: SupabaseClient | null = null;
let isInitialized = false;

export function initializeSupabase(): SupabaseClient {
  if (isInitialized && supabaseClient) {
    return supabaseClient;
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_KEY;

  if (!url) {
    const error = new Error(
      'Missing SUPABASE_URL. Please set SUPABASE_URL in .env.local'
    );
    console.error(error.message);
    throw error;
  }

  if (!key) {
    const error = new Error(
      'Missing SUPABASE_KEY. Please set SUPABASE_KEY in .env.local'
    );
    console.error(error.message);
    throw error;
  }

  try {
    supabaseClient = createClient(url, key);
    isInitialized = true;
    console.log('Supabase client initialized successfully');
    return supabaseClient;
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error);
    throw error;
  }
}

export function getSupabaseClient(): SupabaseClient {
  if (!supabaseClient) {
    return initializeSupabase();
  }
  return supabaseClient;
}

export async function testSupabaseConnection(): Promise<boolean> {
  try {
    const client = getSupabaseClient();
    const { error } = await client.from('products').select('id').limit(1);
    
    if (error) {
      console.error('Supabase connection test failed:', error.message);
      return false;
    }
    
    console.log('Supabase connection test successful');
    return true;
  } catch (error) {
    console.error('Supabase connection error:', error instanceof Error ? error.message : 'Unknown error');
    return false;
  }
}

export function isSupabaseInitialized(): boolean {
  return isInitialized && supabaseClient !== null;
}
