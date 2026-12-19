import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

function getClient() {
  if (client) return client;
  const url = import.meta.env.PUBLIC_SUPABASE_URL;
  const key = import.meta.env.PUBLIC_SUPABASE_KEY;
  if (!url || !key) {
    throw new Error('Supabase não configurado: defina PUBLIC_SUPABASE_URL e PUBLIC_SUPABASE_KEY.');
  }
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export type Participante = { nome: string; igreja: string };

export type Inscricao = {
  tipo: 'individual' | 'grupo';
  modalidade: string;
  modalidade_outra: string | null;
  apresentacao: string;
  participantes: Participante[];
};

export async function enviarInscricao(dados: Inscricao) {
  // Sem .select(): a política RLS permite só inserir, não ler de volta.
  const { error } = await getClient().from('inscricoes').insert(dados);
  if (error) throw error;
}
