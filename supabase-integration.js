import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const config = window.FP_SUPABASE_CONFIG || {};
const SUPABASE_URL = config.url || window.SUPABASE_URL || "";
const SUPABASE_ANON_KEY = config.anonKey || window.SUPABASE_ANON_KEY || "";

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn("Configure SUPABASE_URL e SUPABASE_ANON_KEY antes de usar o Supabase.");
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const bucketName = "projetos";
const allowedImages = ["image/jpeg", "image/png", "image/webp"];
const allowedVideos = ["video/mp4"];

const createPath = (projetoId, file) => {
  const safeName = file.name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_.-]/g, "-")
    .toLowerCase();

  return `${projetoId}/${crypto.randomUUID()}-${safeName}`;
};

const assertFileType = (file, allowedTypes, label) => {
  if (!file) throw new Error(`Selecione um arquivo de ${label}.`);
  if (!allowedTypes.includes(file.type)) {
    throw new Error(`Formato inválido. Envie apenas ${allowedTypes.join(", ")}.`);
  }
};

const uploadMidia = async (projetoId, file, tipo) => {
  const allowedTypes = tipo === "imagem" ? allowedImages : allowedVideos;
  assertFileType(file, allowedTypes, tipo);

  const path = createPath(projetoId, file);
  const upload = await supabase.storage
    .from(bucketName)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false
    });

  if (upload.error) throw upload.error;

  const { data: publicData } = supabase.storage.from(bucketName).getPublicUrl(path);
  const insert = await supabase
    .from("midias")
    .insert({
      projeto_id: projetoId,
      tipo,
      arquivo_url: publicData.publicUrl,
      nome_arquivo: path
    })
    .select()
    .single();

  if (insert.error) throw insert.error;
  return insert.data;
};

export const criarProjeto = async ({ titulo, descricao = "", curso_id, autor = "" }) => {
  const { data, error } = await supabase
    .from("projetos")
    .insert({ titulo, descricao, curso_id, autor })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const loginAdministrador = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
};

export const sairAdministrador = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  return true;
};

export const listarProjetos = async () => {
  const { data, error } = await supabase
    .from("projetos")
    .select("*, cursos(*), midias(*)")
    .order("data_criacao", { ascending: false });

  if (error) throw error;
  return data;
};

export const editarProjeto = async (id, campos) => {
  const { data, error } = await supabase
    .from("projetos")
    .update(campos)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const excluirProjeto = async (id) => {
  const { data: midias, error: midiasError } = await supabase
    .from("midias")
    .select("nome_arquivo")
    .eq("projeto_id", id);

  if (midiasError) throw midiasError;

  const arquivos = (midias || []).map((midia) => midia.nome_arquivo);
  if (arquivos.length) {
    const removeStorage = await supabase.storage.from(bucketName).remove(arquivos);
    if (removeStorage.error) throw removeStorage.error;
  }

  const { error } = await supabase.from("projetos").delete().eq("id", id);
  if (error) throw error;
  return true;
};

export const enviarImagem = (projetoId, file) => uploadMidia(projetoId, file, "imagem");

export const enviarVideo = (projetoId, file) => uploadMidia(projetoId, file, "video");

export const registrarMidiaUrl = async (projetoId, { tipo, arquivo_url, nome_arquivo }) => {
  const { data, error } = await supabase
    .from("midias")
    .insert({
      projeto_id: projetoId,
      tipo,
      arquivo_url,
      nome_arquivo: nome_arquivo || arquivo_url
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const listarMidias = async (projetoId) => {
  const { data, error } = await supabase
    .from("midias")
    .select("*")
    .eq("projeto_id", projetoId)
    .order("data_upload", { ascending: false });

  if (error) throw error;
  return data;
};

export const excluirMidia = async (midiaId) => {
  const { data: midia, error: readError } = await supabase
    .from("midias")
    .select("nome_arquivo")
    .eq("id", midiaId)
    .single();

  if (readError) throw readError;

  const removeStorage = await supabase.storage.from(bucketName).remove([midia.nome_arquivo]);
  if (removeStorage.error) throw removeStorage.error;

  const { error } = await supabase.from("midias").delete().eq("id", midiaId);
  if (error) throw error;
  return true;
};

export const atualizarArquivo = async (midiaId, novoArquivo) => {
  const { data: midia, error: readError } = await supabase
    .from("midias")
    .select("*")
    .eq("id", midiaId)
    .single();

  if (readError) throw readError;

  const tipo = novoArquivo.type === "video/mp4" ? "video" : "imagem";
  const allowedTypes = tipo === "imagem" ? allowedImages : allowedVideos;
  assertFileType(novoArquivo, allowedTypes, tipo);

  const path = createPath(midia.projeto_id, novoArquivo);
  const upload = await supabase.storage.from(bucketName).upload(path, novoArquivo);
  if (upload.error) throw upload.error;

  const removeOld = await supabase.storage.from(bucketName).remove([midia.nome_arquivo]);
  if (removeOld.error) throw removeOld.error;

  const { data: publicData } = supabase.storage.from(bucketName).getPublicUrl(path);
  const update = await supabase
    .from("midias")
    .update({
      tipo,
      arquivo_url: publicData.publicUrl,
      nome_arquivo: path,
      data_upload: new Date().toISOString()
    })
    .eq("id", midiaId)
    .select()
    .single();

  if (update.error) throw update.error;
  return update.data;
};

Object.assign(window, {
  supabaseFP: supabase,
  criarProjeto,
  loginAdministrador,
  sairAdministrador,
  listarProjetos,
  editarProjeto,
  excluirProjeto,
  enviarImagem,
  enviarVideo,
  registrarMidiaUrl,
  listarMidias,
  excluirMidia,
  atualizarArquivo
});
