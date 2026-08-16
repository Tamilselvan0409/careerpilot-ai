import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);

export const geminiAI = async (
  action: string,
  data: Record<string, unknown>
) => {
  const response = await fetch(
    `${supabaseUrl}/functions/v1/gemini-ai`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action,
        data,
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `AI request failed: ${response.status} ${errorText}`
    );
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(
      result.error || 'AI request failed'
    );
  }

  return result.result;
};