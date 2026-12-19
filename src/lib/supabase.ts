import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let publico: SupabaseClient | null = null;
let admin: SupabaseClient | null = null;

function config() {
  const url = import.meta.env.PUBLIC_SUPABASE_URL;
  const key = import.meta.env.PUBLIC_SUPABASE_KEY;
  if (!url || !key) {
    throw new Error('Supabase não configurado: defina PUBLIC_SUPABASE_URL e PUBLIC_SUPABASE_KEY.');
  }
  return { url, key };
}

/** Cliente do formulário público: sempre anônimo, sem sessão. */
function clientePublico() {
  if (publico) return publico;
  const { url, key } = config();
  publico = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return publico;
}

/** Cliente da área da organização: guarda a sessão no navegador. */
export function clienteAdmin() {
  if (admin) return admin;
  const { url, key } = config();
  admin = createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: 'ump-admin-auth' },
  });
  return admin;
}

export type Participante = { nome: string; igreja: string };

export type Inscricao = {
  tipo: 'individual' | 'grupo';
  modalidade: string;
  modalidade_outra: string | null;
  apresentacao: string;
  participantes: Participante[];
};

export type InscricaoSalva = Inscricao & { id: string; created_at: string };

export async function enviarInscricao(dados: Inscricao) {
  // Sem .select(): visitantes podem só inserir, não ler de volta.
  const { error } = await clientePublico().from('inscricoes').insert(dados);
  if (error) throw error;
}

export async function entrar(email: string, senha: string) {
  const { error } = await clienteAdmin().auth.signInWithPassword({ email, password: senha });
  if (error) throw error;
}

export async function sair() {
  await clienteAdmin().auth.signOut();
}

/** Usuário logado e cadastrado na tabela admins? */
export async function usuarioEhAdmin() {
  const sb = clienteAdmin();
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return false;
  const { data, error } = await sb.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle();
  if (error) throw error;
  return !!data;
}

export async function listarInscricoes(): Promise<InscricaoSalva[]> {
  const { data, error } = await clienteAdmin()
    .from('inscricoes')
    .select('id, created_at, tipo, modalidade, modalidade_outra, apresentacao, participantes')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as InscricaoSalva[];
}
