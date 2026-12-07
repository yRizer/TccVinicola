/**
 * API de demonstração que roda dentro do próprio app, sem servidor.
 *
 * Liga com EXPO_PUBLIC_API_URL=demo. Responde às mesmas rotas e no mesmo formato da API em
 * backend/ ({ status, data?, message? }, com os mesmos códigos HTTP e mensagens), usando os dados
 * de exemplo de backend/database/init.sql. Serve para mostrar o app funcionando num site estático
 * (por exemplo no portfólio, no GitHub Pages), onde não há API nem banco.
 *
 * Os dados ficam no localStorage do navegador (ou só em memória fora da web). Não é seguro para
 * dados reais: a senha é guardada só com um hash simples, para não ficar em texto puro.
 */

type Usuario = {
  id: number;
  nome: string;
  email: string;
  senha: string;
  telefone: string | null;
  criado_em: string;
};

type Reserva = {
  id: number;
  usuario_id: number;
  nome_cliente: string;
  email_cliente: string;
  telefone_cliente: string;
  data_visita: string;
  horario_visita: string;
  numero_visitantes: number;
  tipo_tour: string;
  observacoes: string | null;
  status: string;
  criado_em: string;
};

type Banco = { usuarios: Usuario[]; reservas: Reserva[] };

type Resposta = { status: number; body: any };

/** Usuário que já vem cadastrado, para testar sem criar conta. */
export const USUARIO_DEMO = { email: 'visitante@vinicola.com', senha: 'vinho123' };

const QR_REGEX = /^QR[0-9]{3}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const HORA_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const TIPOS_TOUR = ['basico', 'premium', 'exclusivo'];
const STATUS_RESERVA = ['pendente', 'confirmada', 'cancelada', 'concluida'];
const VAGAS_POR_HORARIO = 20;
const CHAVE = 'vinicola-demo-api';

// Mesmo conteúdo de backend/database/init.sql (tabelas itens_qr e imagens_itens)
const ITENS: { id: number; nome_item: string; localizacao: string; descricao: string; qr_code: string }[] = [
  { id: 1, nome_item: 'Parreira Cabernet Sauvignon', localizacao: 'Vinhedo Setor A', descricao: 'Essas parreiras foram plantadas em 2005 e produzem uvas Cabernet Sauvignon, conhecidas por seu sabor encorpado e aroma de frutas escuras.', qr_code: 'QR001' },
  { id: 2, nome_item: 'Parreira Syrah', localizacao: 'Vinhedo Setor B', descricao: 'As uvas Syrah cultivadas aqui geram vinhos intensos, com notas de especiarias e taninos marcantes.', qr_code: 'QR002' },
  { id: 3, nome_item: 'Barril de Carvalho Francês', localizacao: 'Adega 1', descricao: 'Este barril de carvalho francês é usado para envelhecer vinhos tintos, agregando aromas de baunilha e notas amadeiradas.', qr_code: 'QR003' },
  { id: 4, nome_item: 'Tanque de Inox', localizacao: 'Área de Produção', descricao: 'Tanques de aço inoxidável mantêm o controle de temperatura, garantindo frescor e pureza no processo de fermentação.', qr_code: 'QR004' },
  { id: 5, nome_item: 'Sala Histórica', localizacao: 'Centro de Visitação', descricao: 'Espaço dedicado à história da vinícola, fundada em 1980, preservando documentos e fotografias originais.', qr_code: 'QR005' },
  { id: 6, nome_item: 'Premiação 2018', localizacao: 'Hall de Troféus', descricao: 'Em 2018, esta vinícola recebeu medalha de ouro em um concurso internacional pelo Cabernet Sauvignon Reserva.', qr_code: 'QR006' },
  { id: 7, nome_item: 'Jardim Sensorial', localizacao: 'Área Externa', descricao: 'Neste jardim, visitantes podem tocar, cheirar e experimentar ervas e frutas usadas para harmonização de vinhos.', qr_code: 'QR007' },
  { id: 8, nome_item: 'Sala de Degustação', localizacao: 'Bloco Principal', descricao: 'Ambiente projetado para experiências guiadas de degustação, com temperatura e iluminação controladas.', qr_code: 'QR008' },
  { id: 9, nome_item: 'Garrafa Reserva Cabernet 2019', localizacao: 'Loja da Vinícola', descricao: 'Vinho encorpado, com notas de frutas vermelhas maduras e final persistente. Ideal para carnes e queijos fortes.', qr_code: 'QR009' },
  { id: 10, nome_item: 'Espumante Brut Rosé', localizacao: 'Loja da Vinícola', descricao: 'Espumante leve e refrescante, com notas de morango e cereja. Produzido pelo método Charmat.', qr_code: 'QR010' },
];

const IMAGENS: [number, string][] = [
  [1, 'https://placehold.co/800x533/FFDDDD/333.jpg?text=Parreira+Cabernet+1&font=roboto'],
  [1, 'https://placehold.co/800x800/DDFFDD/222.jpg?text=Parreira+Cabernet+2&font=roboto'],
  [2, 'https://placehold.co/800x533/DDDDFF/111.jpg?text=Parreira+Syrah+1&font=roboto'],
  [2, 'https://placehold.co/800x1200/FFEEDD/222.jpg?text=Parreira+Syrah+2&font=roboto'],
  [3, 'https://placehold.co/800x533/F5F5DC/333.jpg?text=Barril+Carvalho+Frances+1&font=roboto'],
  [3, 'https://placehold.co/800x800/DDEEFF/222.jpg?text=Barril+Carvalho+Frances+2&font=roboto'],
  [3, 'https://placehold.co/800x1200/E0FFE0/111.jpg?text=Barril+Carvalho+Frances+3&font=roboto'],
  [4, 'https://placehold.co/800x533/C0C0C0/000.jpg?text=Tanque+Inox+1&font=roboto'],
  [4, 'https://placehold.co/800x800/EEEEEE/333.jpg?text=Tanque+Inox+2&font=roboto'],
  [5, 'https://placehold.co/800x533/FFF8DC/111.jpg?text=Sala+Historica+1&font=roboto'],
  [5, 'https://placehold.co/800x800/F5DEB3/000.jpg?text=Sala+Historica+2&font=roboto'],
  [6, 'https://placehold.co/800x533/E6E6FA/222.jpg?text=Premiacao+2018+1&font=roboto'],
  [6, 'https://placehold.co/800x800/FFDAB9/111.jpg?text=Premiacao+2018+2&font=roboto'],
  [7, 'https://placehold.co/800x533/98FB98/222.jpg?text=Jardim+Sensorial+1&font=roboto'],
  [7, 'https://placehold.co/800x1200/87CEEB/111.jpg?text=Jardim+Sensorial+2&font=roboto'],
  [7, 'https://placehold.co/800x800/FFB6C1/000.jpg?text=Jardim+Sensorial+3&font=roboto'],
  [8, 'https://placehold.co/800x533/F0FFF0/222.jpg?text=Sala+Degustacao+1&font=roboto'],
  [8, 'https://placehold.co/800x800/FFE4E1/111.jpg?text=Sala+Degustacao+2&font=roboto'],
  [9, 'https://placehold.co/800x533/FAFAD2/222.jpg?text=Reserva+Cabernet+2019+1&font=roboto'],
  [9, 'https://placehold.co/800x800/FFEFD5/111.jpg?text=Reserva+Cabernet+2019+2&font=roboto'],
  [9, 'https://placehold.co/800x1200/F5FFFA/000.jpg?text=Reserva+Cabernet+2019+3&font=roboto'],
  [10, 'https://placehold.co/800x533/FFF0F5/111.jpg?text=Espumante+Brut+Rose+1&font=roboto'],
  [10, 'https://placehold.co/800x800/FFCCE5/000.jpg?text=Espumante+Brut+Rose+2&font=roboto'],
];

/** Hash simples (FNV-1a) só para a senha não ficar em texto puro no localStorage. */
function hashSenha(senha: string) {
  let h = 0x811c9dc5;
  for (const c of `vinicola:${senha}`) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `fnv1a:${h.toString(16)}`;
}

function agora() {
  return new Date().toISOString();
}

function bancoInicial(): Banco {
  return {
    usuarios: [{
      id: 1,
      nome: 'Visitante',
      email: USUARIO_DEMO.email,
      senha: hashSenha(USUARIO_DEMO.senha),
      telefone: '(19) 99999-0000',
      criado_em: agora(),
    }],
    reservas: [],
  };
}

const armazenamento: Storage | null = (() => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
})();

let banco: Banco | null = null;

function carregar(): Banco {
  if (banco) return banco;
  try {
    const salvo = armazenamento?.getItem(CHAVE);
    banco = salvo ? JSON.parse(salvo) : bancoInicial();
  } catch {
    banco = bancoInicial();
  }
  return banco!;
}

function salvar() {
  try {
    armazenamento?.setItem(CHAVE, JSON.stringify(banco));
  } catch {
    // sem espaço ou bloqueado: segue só em memória
  }
}

const ok = (data: any, status = 200, message?: string): Resposta =>
  ({ status, body: message ? { status: 'success', message, data } : { status: 'success', data } });
const erro = (status: number, message: string): Resposta => ({ status, body: { status: 'error', message } });

function semSenha({ senha: _omit, ...u }: Usuario) {
  return u;
}

function parseId(valor: string) {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function dataValida(data: unknown) {
  if (typeof data !== 'string' || !DATA_REGEX.test(data)) return false;
  const d = new Date(`${data}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === data;
}

/** Data de hoje (AAAA-MM-DD) no fuso de São Paulo, como na API. */
function hoje() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

function vagas(data: string, horario: string, ignorarId: number | null = null) {
  const ocupadas = carregar().reservas
    .filter((r) => r.data_visita === data && r.horario_visita === horario && r.status !== 'cancelada' && r.id !== ignorarId)
    .reduce((soma, r) => soma + r.numero_visitantes, 0);
  const vagas_restantes = Math.max(VAGAS_POR_HORARIO - ocupadas, 0);
  return { data, horario, capacidade: VAGAS_POR_HORARIO, vagas_restantes, disponivel: vagas_restantes > 0 };
}

function validarReserva(r: any): string | null {
  if (!r || typeof r !== 'object') return 'Dados da reserva ausentes.';
  if (!Number.isInteger(Number(r.usuario_id)) || Number(r.usuario_id) <= 0) return 'Usuário inválido.';
  if (!r.nome_cliente || !String(r.nome_cliente).trim()) return 'Informe o nome do cliente.';
  if (typeof r.email_cliente !== 'string' || !EMAIL_REGEX.test(r.email_cliente.trim())) return 'E-mail do cliente inválido.';
  if (!r.telefone_cliente || !String(r.telefone_cliente).trim()) return 'Informe o telefone do cliente.';
  if (!dataValida(r.data_visita)) return 'Data da visita inválida (use AAAA-MM-DD).';
  if (typeof r.horario_visita !== 'string' || !HORA_REGEX.test(r.horario_visita)) return 'Horário da visita inválido (use HH:MM).';
  const visitantes = Number(r.numero_visitantes);
  if (!Number.isInteger(visitantes) || visitantes < 1 || visitantes > 50) return 'Número de visitantes deve ser entre 1 e 50.';
  if (!TIPOS_TOUR.includes(r.tipo_tour)) return `Tipo de tour inválido (use ${TIPOS_TOUR.join(', ')}).`;
  return null;
}

function prepararReserva(corpo: any, ignorarId: number | null = null): { data?: any; erro?: Resposta } {
  const r = { ...(corpo || {}) };
  r.numero_visitantes = Number(r.numero_visitantes ?? 1);
  const msg = validarReserva(r);
  if (msg) return { erro: erro(400, msg) };
  if (r.data_visita < hoje()) return { erro: erro(400, 'A data da visita já passou.') };
  if (!carregar().usuarios.some((u) => u.id === Number(r.usuario_id))) return { erro: erro(404, 'Usuário não encontrado.') };
  const v = vagas(r.data_visita, r.horario_visita, ignorarId);
  if (r.numero_visitantes > v.vagas_restantes) {
    return { erro: erro(409, `Horário sem vagas suficientes (restam ${v.vagas_restantes}).`) };
  }
  return { data: r };
}

function proximoId(lista: { id: number }[]) {
  return lista.reduce((max, x) => Math.max(max, x.id), 0) + 1;
}

/** Atende uma requisição como a API faria. */
function rotear(metodo: string, caminho: string, corpo: any): Resposta {
  const db = carregar();
  const [rota] = caminho.split('?');
  const p = rota.split('/').filter(Boolean).map(decodeURIComponent);

  if (metodo === 'GET' && p.length === 0) return ok(undefined, 200, 'API da Vinícola no ar (modo demonstração)');

  // QR codes
  if (metodo === 'GET' && p[0] === 'qr-info' && p.length === 2) {
    if (!QR_REGEX.test(p[1])) return erro(400, 'Formato de QR Code inválido.');
    const item = ITENS.find((i) => i.qr_code === p[1]);
    if (!item) return erro(404, 'Nenhum item encontrado para o QR Code fornecido.');
    return ok([{ ...item, images: IMAGENS.filter(([id]) => id === item.id).map(([, url]) => url) }]);
  }

  // Usuários
  if (p[0] === 'auth') {
    if (metodo === 'POST' && p[1] === 'register') {
      const { nome, email, senha, telefone } = corpo || {};
      if (!nome || !String(nome).trim()) return erro(400, 'Informe o nome.');
      if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) return erro(400, 'E-mail inválido.');
      if (typeof senha !== 'string' || senha.length < 6) return erro(400, 'A senha deve ter no mínimo 6 caracteres.');
      const emailNormalizado = email.trim().toLowerCase();
      if (db.usuarios.some((u) => u.email === emailNormalizado)) return erro(409, 'E-mail já cadastrado.');
      const usuario: Usuario = {
        id: proximoId(db.usuarios),
        nome: String(nome).trim(),
        email: emailNormalizado,
        senha: hashSenha(senha),
        telefone: telefone || null,
        criado_em: agora(),
      };
      db.usuarios.push(usuario);
      salvar();
      return ok(semSenha(usuario), 201, 'Usuário cadastrado com sucesso.');
    }

    if (metodo === 'POST' && p[1] === 'login') {
      const { email, senha } = corpo || {};
      if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim()) || typeof senha !== 'string') {
        return erro(400, 'Informe e-mail e senha.');
      }
      const usuario = db.usuarios.find((u) => u.email === email.trim().toLowerCase());
      if (!usuario || usuario.senha !== hashSenha(senha)) return erro(401, 'E-mail ou senha incorretos.');
      return ok(semSenha(usuario), 200, 'Login realizado com sucesso.');
    }

    if (p[1] === 'user' && p.length === 3) {
      const id = parseId(p[2]);
      const usuario = db.usuarios.find((u) => u.id === id);
      if (!usuario) return erro(404, 'Usuário não encontrado.');
      if (metodo === 'GET') return ok(semSenha(usuario));
      if (metodo === 'PUT') {
        const { nome, telefone } = corpo || {};
        if (!nome || !String(nome).trim()) return erro(400, 'Informe o nome.');
        usuario.nome = String(nome).trim();
        usuario.telefone = telefone || null;
        salvar();
        return ok(semSenha(usuario));
      }
    }
  }

  // Reservas
  if (p[0] === 'reservations') {
    if (metodo === 'POST' && p.length === 1) {
      const { data, erro: falha } = prepararReserva(corpo);
      if (falha) return falha;
      const reserva: Reserva = {
        id: proximoId(db.reservas),
        usuario_id: Number(data.usuario_id),
        nome_cliente: data.nome_cliente,
        email_cliente: data.email_cliente,
        telefone_cliente: data.telefone_cliente,
        data_visita: data.data_visita,
        horario_visita: data.horario_visita,
        numero_visitantes: data.numero_visitantes,
        tipo_tour: data.tipo_tour,
        observacoes: data.observacoes || null,
        status: 'pendente',
        criado_em: agora(),
      };
      db.reservas.push(reserva);
      salvar();
      return ok(reserva, 201, 'Reserva criada com sucesso.');
    }

    if (metodo === 'GET' && p[1] === 'check-availability' && p.length === 4) {
      if (!dataValida(p[2]) || !HORA_REGEX.test(p[3])) return erro(400, 'Use data AAAA-MM-DD e horário HH:MM.');
      return ok(vagas(p[2], p[3]));
    }

    if (metodo === 'GET' && p[1] === 'user' && p.length === 3) {
      const id = parseId(p[2]);
      if (!id) return erro(400, 'Usuário inválido.');
      const lista = db.reservas
        .filter((r) => r.usuario_id === id)
        .sort((a, b) => `${b.data_visita} ${b.horario_visita}`.localeCompare(`${a.data_visita} ${a.horario_visita}`));
      return ok(lista);
    }

    if (p.length >= 2) {
      const id = parseId(p[1]);
      const reserva = db.reservas.find((r) => r.id === id);

      if (metodo === 'PATCH' && p[2] === 'status') {
        const { status } = corpo || {};
        if (!STATUS_RESERVA.includes(status)) return erro(400, `Status inválido (use ${STATUS_RESERVA.join(', ')}).`);
        if (!reserva) return erro(404, 'Reserva não encontrada.');
        reserva.status = status;
        salvar();
        return ok(reserva);
      }

      if (p.length === 2) {
        if (!reserva) return erro(404, 'Reserva não encontrada.');
        if (metodo === 'GET') return ok(reserva);
        if (metodo === 'PUT') {
          const { data, erro: falha } = prepararReserva({ ...reserva, ...corpo, usuario_id: reserva.usuario_id }, reserva.id);
          if (falha) return falha;
          Object.assign(reserva, {
            nome_cliente: data.nome_cliente,
            email_cliente: data.email_cliente,
            telefone_cliente: data.telefone_cliente,
            data_visita: data.data_visita,
            horario_visita: data.horario_visita,
            numero_visitantes: data.numero_visitantes,
            tipo_tour: data.tipo_tour,
            observacoes: data.observacoes || null,
          });
          salvar();
          return ok(reserva);
        }
        if (metodo === 'DELETE') {
          db.reservas = db.reservas.filter((r) => r.id !== reserva.id);
          salvar();
          return ok(undefined, 200, 'Reserva removida.');
        }
      }
    }
  }

  return erro(404, `Rota ${metodo} ${caminho} não encontrada.`);
}

/**
 * Faz o papel do fetch para a API: devolve um objeto com ok, status e json(), como um Response,
 * depois de uma pequena espera para os estados de "carregando" do app aparecerem.
 */
export async function demoFetch(caminho: string, opcoes: RequestInit = {}) {
  const metodo = (opcoes.method || 'GET').toUpperCase();
  let corpo: any = {};
  if (typeof opcoes.body === 'string' && opcoes.body.trim()) {
    try {
      corpo = JSON.parse(opcoes.body);
    } catch {
      corpo = null;
    }
  }

  await new Promise((r) => setTimeout(r, 250));
  const { status, body } = corpo === null
    ? erro(400, 'JSON inválido no corpo da requisição.')
    : rotear(metodo, caminho, corpo);

  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => JSON.parse(JSON.stringify(body ?? null)),
  };
}
