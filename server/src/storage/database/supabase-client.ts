import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as path from 'path';

let envLoaded = false;

interface SupabaseCredentials {
  url: string;
  anonKey: string;
}

function loadEnv(): void {
  if (envLoaded) {
    return;
  }

  try {
    // 从 server 目录加载 .env 文件
    const envPath = path.resolve(__dirname, '..', '..', '..', '.env');
    require('dotenv').config({ path: envPath });
    console.log('[Supabase] 环境变量已加载，从:', envPath);
    envLoaded = true;
  } catch (error) {
    console.warn('[Supabase] dotenv加载失败:', error instanceof Error ? error.message : String(error));
  }
}

function getSupabaseCredentials(): SupabaseCredentials {
  loadEnv();

  const url = process.env.COZE_SUPABASE_URL || process.env.SUPABASE_URL;
  const anonKey = process.env.COZE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  if (!url) {
    throw new Error('SUPABASE_URL is not set (支持 COZE_SUPABASE_URL 或 SUPABASE_URL)');
  }
  if (!anonKey) {
    throw new Error('SUPABASE_ANON_KEY is not set (支持 COZE_SUPABASE_ANON_KEY 或 SUPABASE_ANON_KEY)');
  }

  return { url, anonKey };
}

function getSupabaseClient(token?: string): SupabaseClient {
  const { url, anonKey } = getSupabaseCredentials();

  if (token) {
    return createClient(url, anonKey, {
      global: {
        headers: { Authorization: `Bearer ${token}` },
      },
      db: {
        timeout: 60000,
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return createClient(url, anonKey, {
    db: {
      timeout: 60000,
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export { loadEnv, getSupabaseCredentials, getSupabaseClient };
