import 'dotenv/config';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { createClient } from '@supabase/supabase-js';
import multer from 'multer';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Configure SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ficheiro .env.');
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});
const authClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false }
});
const app = express();
const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    callback(null, file.mimetype.startsWith('image/'));
  }
});
const port = Number(process.env.PORT || 3000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const initialState = {
  settings: {
    name: 'BurguerBom',
    phone: '+244 900 000 000',
    whatsapp: '+244 900 000 000',
    email: 'geral@burguerbom.ao',
    address: 'Luanda, Angola',
    hours: 'Todos os dias, 10h00–22h00',
    footer: 'Obrigado por escolher a BurguerBom. Sabor que dá gosto!',
    deliveryFee: 1000,
    deliveryEnabled: true,
    instagram: '@burguerbom',
    notice: ''
  },
  users: [],
  heroSlides: [
    { id: 'h1', eyebrow: 'SABOR QUE DÁ GOSTO', title: 'O teu próximo hambúrguer favorito.', description: 'Hambúrgueres irresistíveis, preparados com ingredientes frescos e aquele sabor que dá gosto.', buttonText: 'Explorar menu', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1800&q=85', active: true },
    { id: 'h2', eyebrow: 'COMBO DA SEMANA', title: 'Mais sabor por menos.', description: 'Hambúrguer, batata crocante e bebida numa combinação perfeita para abrir o apetite.', buttonText: 'Ver combos', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1800&q=85', active: true },
    { id: 'h3', eyebrow: 'CROCANTE E IRRESISTÍVEL', title: 'Acompanhamentos que fecham o prato.', description: 'Batatas quentes e crocantes, temperadas na medida certa para acompanhar a tua refeição.', buttonText: 'Escolher batatas', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=1800&q=85', active: true },
    { id: 'h4', eyebrow: 'O FINAL MAIS DOCE', title: 'Sabores para refrescar o dia.', description: 'Milkshakes cremosos e bebidas geladas para completar a tua experiência BurguerBom.', buttonText: 'Ver bebidas', image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=1800&q=85', active: true }
  ],
  products: [
    { id: 'p1', name: 'Classic BurguerBom', category: 'Hambúrgueres', price: 3500, description: 'Pão brioche, hambúrguer de vaca grelhado, queijo cheddar, alface, tomate e molho especial da casa.', ingredients: 'Pão brioche, carne de vaca, cheddar, alface, tomate e molho da casa.', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85', available: true, featured: true, featureReason: 'O favorito dos nossos clientes', addons: [{ name: 'Queijo extra', price: 400 }, { name: 'Bacon', price: 700 }, { name: 'Molho especial', price: 250 }] },
    { id: 'p2', name: 'Double Cheese', category: 'Hambúrgueres', price: 4800, description: 'Dois hambúrgueres suculentos, queijo duplo e molho artesanal.', ingredients: 'Pão, duas carnes, queijo cheddar e molho artesanal.', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85', available: true, featured: true, featureReason: 'Destaque da semana', addons: [{ name: 'Bacon', price: 700 }, { name: 'Cebola caramelizada', price: 350 }] },
    { id: 'p3', name: 'Crispy Chicken', category: 'Frangos', price: 3900, description: 'Frango crocante, alface fresca e maionese temperada.', ingredients: 'Pão, frango panado, alface e maionese.', image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=85', available: true, featured: false, featureReason: '', addons: [{ name: 'Queijo extra', price: 400 }, { name: 'Molho picante', price: 250 }] },
    { id: 'p4', name: 'Batata Especial', category: 'Acompanhamentos', price: 1800, description: 'Batatas fritas crocantes com tempero especial.', ingredients: 'Batata, sal e temperos da casa.', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85', available: true, featured: false, featureReason: '', addons: [{ name: 'Queijo derretido', price: 500 }, { name: 'Bacon', price: 700 }] },
    { id: 'p5', name: 'Combo BurguerBom', category: 'Combos', price: 5900, description: 'Hambúrguer clássico, batata frita e bebida à escolha.', ingredients: 'Hambúrguer clássico, batata frita e refrigerante.', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85', available: true, featured: true, featureReason: 'Melhor combinação para partilhar', addons: [{ name: 'Bebida grande', price: 500 }, { name: 'Queijo extra', price: 400 }] },
    { id: 'p6', name: 'Milkshake Chocolate', category: 'Bebidas', price: 2200, description: 'Milkshake cremoso de chocolate, preparado na hora.', ingredients: 'Leite, gelado e chocolate.', image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=85', available: true, featured: false, featureReason: '', addons: [{ name: 'Chantilly', price: 300 }] }
  ],
  ads: [{ id: 'a1', title: 'Combo da semana', description: 'Aproveita o nosso combo especial com hambúrguer, batata e bebida.', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80', active: true, link: '' }],
  faqs: [
    { id: 'f1', q: 'Como posso fazer uma encomenda?', a: 'Escolha os produtos, adicione ao carrinho, confirme os seus dados e envie a encomenda. A nossa equipa entrará em contacto para confirmar.' },
    { id: 'f2', q: 'Quais são os métodos de pagamento?', a: 'Os métodos de pagamento serão comunicados pela equipa no momento da confirmação. O pagamento online ainda não está disponível.' },
    { id: 'f3', q: 'Posso levantar a minha encomenda?', a: 'Sim. Pode escolher levantamento no estabelecimento, conforme a disponibilidade.' },
    { id: 'f4', q: 'Como posso apresentar uma reclamação?', a: 'Entre na sua conta e utilize o botão Suporte para enviar a sua mensagem.' }
  ],
  orders: [],
  tickets: [],
  notifications: [],
  audit: [],
  categories: ['Hambúrgueres', 'Frangos', 'Cachorros-quentes', 'Pizzas', 'Acompanhamentos', 'Bebidas', 'Sobremesas', 'Combos']
};

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Demasiadas tentativas. Tenta novamente mais tarde.' }
});
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Foram criadas demasiadas contas. Tenta novamente mais tarde.' }
});

function sendError(res, status, message) {
  return res.status(status).json({ error: message });
}

function localizedAuthError(error) {
  const message = String(error?.message || '').toLowerCase();
  if (message.includes('already registered') || message.includes('already been registered') || message.includes('user already exists')) {
    return 'Este email já está associado a uma conta.';
  }
  if (message.includes('password') && (message.includes('weak') || message.includes('short') || message.includes('at least'))) {
    return 'A palavra-passe não cumpre os requisitos mínimos.';
  }
  if (message.includes('email') && (message.includes('invalid') || message.includes('valid'))) {
    return 'Introduz um endereço de email válido.';
  }
  if (message.includes('rate limit') || message.includes('too many requests')) {
    return 'Foram feitas demasiadas tentativas. Tenta novamente mais tarde.';
  }
  return 'Não foi possível concluir o pedido. Verifica os dados e tenta novamente.';
}

const stateValidationMessages = new Set([
  'Dados inválidos.',
  'Não tens permissão para esta ação porque a tua conta foi bloqueada por um administrador. Contacta-nos pelo suporte.',
  'Encomenda inválida.',
  'Produto ou quantidade inválida na encomenda.',
  'Adicional inválido na encomenda.',
  'O total da encomenda não corresponde aos produtos.',
  'Escolhe uma opção de entrega válida.',
  'A entrega não está disponível. Escolhe levantamento.',
  'Indica o endereço de entrega.',
  'A taxa de entrega configurada é inválida.',
  'Indica uma taxa de entrega válida.',
  'Mensagem de suporte inválida.',
  'Esta encomenda já foi concluída pelo cliente e não pode ser alterada.',
  'Indica o motivo do cancelamento.'
]);

function localizedStateError(error) {
  return stateValidationMessages.has(error?.message)
    ? error.message
    : 'Não foi possível guardar as alterações. Tenta novamente.';
}

async function authenticate(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return sendError(res, 401, 'Inicia sessão para continuar.');

  const { data: { user }, error } = await authClient.auth.getUser(token);
  if (error || !user) return sendError(res, 401, 'Sessão inválida ou expirada.');

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
  if (profileError || !profile) return sendError(res, 403, 'Perfil de utilizador não encontrado.');

  req.user = user;
  req.profile = profile;
  next();
}

async function getState() {
  const { data, error } = await supabase
    .from('platform_state')
    .select('state, updated_at')
    .eq('id', 'main')
    .single();
  if (error) throw error;
  const state = { ...initialState, ...data.state, settings: { ...initialState.settings, ...data.state.settings } };
  Object.defineProperty(state, 'updatedAt', { value: data.updated_at || '', enumerable: false });
  return state;
}

async function storeState(state) {
  const { error } = await supabase
    .from('platform_state')
    .upsert({ id: 'main', state, updated_at: new Date().toISOString() });
  if (error) throw error;
}

async function ensurePlatformImagesBucket() {
  const bucketName = 'platform-images';
  const { error: bucketError } = await supabase.storage.getBucket(bucketName);
  if (!bucketError) return bucketName;
  const { error: createError } = await supabase.storage.createBucket(bucketName, { public: true });
  if (createError && !createError.message?.toLowerCase().includes('already exists')) throw createError;
  return bucketName;
}

function publicState(state) {
  return {
    ...state,
    ads: state.ads.filter((ad) => ad.active),
    users: [],
    orders: [],
    tickets: [],
    notifications: [],
    audit: []
  };
}

function profileAsUser(profile, email) {
  return {
    id: profile.id,
    name: profile.name,
    email,
    phone: profile.phone,
    role: profile.role,
    blocked: profile.blocked,
    blockReason: profile.block_reason,
    favorites: profile.favorites,
    savedAds: profile.saved_ads
  };
}

async function getAdminState(state) {
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return { ...state, users: profiles.map((profile) => profileAsUser(profile, profile.email)) };
}

function stateForUser(state, profile, email) {
  const user = profileAsUser(profile, email);
  if (['admin', 'superadmin'].includes(profile.role)) {
    return { ...state, users: state.users.filter((item) => item.id !== user.id).concat(user) };
  }
  return {
    ...publicState(state),
    users: [user],
    orders: state.orders.filter((order) => order.userId === user.id),
    tickets: state.tickets.filter((ticket) => ticket.userId === user.id),
    notifications: state.notifications.filter((notice) => notice.userId === user.id),
    audit: []
  };
}

async function updateCustomerState(state, incoming, profile) {
  if (!incoming || typeof incoming !== 'object') throw new Error('Dados inválidos.');
  const admins = await supabase.from('profiles').select('id').in('role', ['admin', 'superadmin']);
  if (admins.error) throw admins.error;
  const user = incoming.users?.find((item) => item.id === profile.id);
  if (user && !profile.blocked) {
    const { error } = await supabase.from('profiles').update({
      name: String(user.name || '').slice(0, 120),
      phone: String(user.phone || '').slice(0, 40),
      favorites: Array.isArray(user.favorites) ? user.favorites : [],
      saved_ads: Array.isArray(user.savedAds) ? user.savedAds : []
    }).eq('id', profile.id);
    if (error) throw error;
  }

  const knownOrders = new Set(state.orders.map((order) => order.id));
  const orders = (incoming.orders || []).filter((order) => !knownOrders.has(order.id));
  if (profile.blocked && orders.length) throw new Error('Não tens permissão para esta ação porque a tua conta foi bloqueada por um administrador. Contacta-nos pelo suporte.');
  for (const order of orders) {
    if (order.userId !== profile.id || !Array.isArray(order.items) || !order.items.length) {
      throw new Error('Encomenda inválida.');
    }

    if (!['Entrega', 'Levantamento'].includes(order.delivery)) {
      throw new Error('Escolhe uma opção de entrega válida.');
    }
    if (order.delivery === 'Entrega' && !state.settings.deliveryEnabled) {
      throw new Error('A entrega não está disponível. Escolhe levantamento.');
    }
    if (order.delivery === 'Entrega' && !String(order.address || '').trim()) {
      throw new Error('Indica o endereço de entrega.');
    }
    let total = 0;
    for (const item of order.items) {
      const product = state.products.find((candidate) => candidate.id === item.id && candidate.available);
      if (!product || !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 30) {
        throw new Error('Produto ou quantidade inválida na encomenda.');
      }
      const addOnTotal = (item.addons || []).reduce((sum, selected) => {
        const valid = product.addons?.find((addon) => addon.name === selected.name && addon.price === selected.price);
        if (!valid) throw new Error('Adicional inválido na encomenda.');
        return sum + valid.price;
      }, 0);
      total += (product.price + addOnTotal) * item.qty;
    }
    if (order.delivery === 'Entrega') {
      const deliveryFee = Number(state.settings.deliveryFee);
      if (!Number.isFinite(deliveryFee) || deliveryFee < 0) throw new Error('A taxa de entrega configurada é inválida.');
      total += deliveryFee;
    }
    if (Number(order.total) !== total) throw new Error('O total da encomenda não corresponde aos produtos.');
    state.orders.unshift({ ...order, status: 'Pendente', total });
    const message = `${String(order.customer || profile.name).slice(0, 120)} enviou uma encomenda de ${total} Kz.`;
    state.notifications.unshift({ id: randomUUID(), userId: profile.id, title: 'Encomenda recebida', message: 'A tua encomenda foi enviada e aguarda confirmação da equipa.', date: new Date().toLocaleString('pt-AO'), read: false });
    for (const admin of admins.data) {
      state.notifications.unshift({ id: randomUUID(), userId: admin.id, title: 'Nova encomenda recebida', message, date: new Date().toLocaleString('pt-AO'), read: false });
    }
  }

  for (const incomingOrder of incoming.orders || []) {
    const storedOrder = state.orders.find((order) => order.id === incomingOrder.id && order.userId === profile.id);
    if (!storedOrder || storedOrder.status === 'Concluída' || storedOrder.status === 'Cancelada') continue;
    if (incomingOrder.status === 'Concluída') {
      storedOrder.status = 'Concluída';
      state.audit.unshift({
        id: randomUUID(),
        who: profile.name,
        action: `Concluiu encomenda ${storedOrder.id.slice(-6)}`,
        date: new Date().toLocaleString('pt-AO')
      });
      state.audit = state.audit.slice(0, 150);
    }
    if (incomingOrder.status === 'Cancelada') {
      const reason = String(incomingOrder.cancellationReason || '').trim();
      if (!reason) throw new Error('Indica o motivo do cancelamento.');
      storedOrder.status = 'Cancelada';
      storedOrder.cancellationReason = reason.slice(0, 1000);
      state.audit.unshift({
        id: randomUUID(),
        who: profile.name,
        action: `Cancelou encomenda ${storedOrder.id.slice(-6)}: ${reason.slice(0, 200)}`,
        date: new Date().toLocaleString('pt-AO')
      });
      state.audit = state.audit.slice(0, 150);
      for (const admin of admins.data) {
        state.notifications.unshift({
          id: randomUUID(),
          userId: admin.id,
          title: 'Encomenda cancelada pelo cliente',
          message: `${profile.name} cancelou a encomenda #${storedOrder.id.slice(-6).toUpperCase()}. Motivo: ${reason.slice(0, 500)}`,
          date: new Date().toLocaleString('pt-AO'),
          read: false
        });
      }
    }
  }

  const knownTickets = new Set(state.tickets.map((ticket) => ticket.id));
  const tickets = (incoming.tickets || []).filter((ticket) => !knownTickets.has(ticket.id));
  for (const ticket of tickets) {
    if (ticket.userId !== profile.id || !ticket.subject || !ticket.message) throw new Error('Mensagem de suporte inválida.');
    state.tickets.unshift({ ...ticket, status: 'Aberto', reply: '' });
    for (const admin of admins.data) {
      state.notifications.unshift({ id: randomUUID(), userId: admin.id, title: 'Nova mensagem de suporte', message: `${String(ticket.customer || profile.name).slice(0, 120)}: ${String(ticket.subject).slice(0, 160)}`, date: new Date().toLocaleString('pt-AO'), read: false });
    }
  }
  for (const notice of incoming.notifications || []) {
    const storedNotice = state.notifications.find((item) => item.id === notice.id && item.userId === profile.id);
    if (storedNotice) storedNotice.read = Boolean(notice.read);
  }
  await storeState(state);
}

app.post('/api/auth/register', registerLimiter, async (req, res) => {
  const { email, password, name, phone } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || password.length < 8 || typeof name !== 'string' || !name.trim()) {
    return sendError(res, 400, 'Indica nome, email e uma palavra-passe com pelo menos 8 caracteres.');
  }
  const { data, error } = await supabase.auth.admin.createUser({
    email: email.trim().toLowerCase(),
    password,
    email_confirm: true,
    user_metadata: { name: String(name).slice(0, 120), phone: String(phone || '').slice(0, 40) }
  });
  if (error) return sendError(res, 400, localizedAuthError(error));
  const { data: sessionData, error: signInError } = await authClient.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password
  });
  if (signInError || !sessionData.session) return sendError(res, 500, 'Conta criada, mas não foi possível iniciar sessão.');
  const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
  if (profileError) return sendError(res, 500, 'Conta criada, mas não foi possível carregar o perfil.');
  await storeState(await getState());
  return res.status(201).json({ session: sessionData.session, user: profileAsUser(profile, data.user.email) });
});

app.post('/api/auth/login', loginLimiter, async (req, res) => {
  const { email, password, portal } = req.body || {};
  if (!['customer', 'admin'].includes(portal)) return sendError(res, 400, 'Indica o tipo de acesso.');
  if (!email || !password) return sendError(res, 400, 'Indica email e palavra-passe.');
  const { data, error } = await authClient.auth.signInWithPassword({
    email: String(email).trim().toLowerCase(),
    password: String(password)
  });
  if (error || !data.session) return sendError(res, 401, 'Email ou palavra-passe incorretos.');
  const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
  if (profileError) return sendError(res, 500, 'Não foi possível carregar o perfil.');
  const isAdmin = ['admin', 'superadmin'].includes(profile.role);
  if ((portal === 'admin' && !isAdmin) || (portal === 'customer' && profile.role !== 'customer')) {
    return sendError(res, 403, portal === 'admin'
      ? 'Esta conta não tem acesso ao painel administrativo.'
      : 'Esta conta não tem acesso ao painel de clientes.');
  }
  return res.json({ session: data.session, user: profileAsUser(profile, data.user.email) });
});

app.post('/api/auth/refresh', async (req, res) => {
  const refreshToken = req.body?.refresh_token;
  if (typeof refreshToken !== 'string' || !refreshToken) {
    return sendError(res, 400, 'A sessão expirou. Inicia sessão novamente.');
  }
  const { data, error } = await authClient.auth.refreshSession({ refresh_token: refreshToken });
  if (error || !data.session || !data.user) {
    return sendError(res, 401, 'A sessão expirou. Inicia sessão novamente.');
  }
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single();
  if (profileError || !profile) return sendError(res, 403, 'Perfil de utilizador não encontrado.');
  return res.json({ session: data.session, user: profileAsUser(profile, data.user.email) });
});

app.get('/api/auth/me', authenticate, (req, res) => {
  res.json({ user: profileAsUser(req.profile, req.user.email) });
});

app.post('/api/admin/verify-password', authenticate, async (req, res) => {
  if (!['admin', 'superadmin'].includes(req.profile.role)) {
    return sendError(res, 403, 'Apenas administradores podem confirmar esta ação.');
  }
  const password = req.body?.password;
  if (typeof password !== 'string' || !password) {
    return sendError(res, 400, 'Indica a palavra-passe atual.');
  }
  const { error } = await authClient.auth.signInWithPassword({
    email: req.user.email,
    password
  });
  if (error) return sendError(res, 401, 'Palavra-passe incorreta.');
  return res.json({ ok: true });
});

app.get('/api/state/version', (req, res, next) => req.get('authorization') ? authenticate(req, res, next) : next(), async (_req, res) => {
  try {
    const { data, error } = await supabase.from('platform_state').select('updated_at').eq('id', 'main').single();
    if (error) throw error;
    res.set('Cache-Control', 'no-store');
    return res.json({ version: data.updated_at || '' });
  } catch (error) {
    console.error('GET /api/state/version:', error.message);
    return sendError(res, 500, 'Não foi possível verificar as atualizações.');
  }
});

app.get('/api/state', async (req, res) => {
  try {
    const state = await getState();
    res.set('Cache-Control', 'no-store');
    res.set('X-State-Version', state.updatedAt);
    const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) return res.json(publicState(state));
    const { data: { user }, error } = await authClient.auth.getUser(token);
    if (error || !user) return sendError(res, 401, 'Sessão inválida ou expirada.');
    const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (profileError || !profile) return sendError(res, 403, 'Perfil de utilizador não encontrado.');
    const userState = ['admin', 'superadmin'].includes(profile.role)
      ? await getAdminState(state)
      : state;
    return res.json(stateForUser(userState, profile, user.email));
  } catch (error) {
    console.error('GET /api/state:', error.message);
    return sendError(res, 500, 'Não foi possível carregar os dados da plataforma.');
  }
});

app.put('/api/state', authenticate, async (req, res) => {
  try {
    const incoming = req.body;
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
      return sendError(res, 400, 'Formato de dados inválido.');
    }
    const state = await getState();
    if (['admin', 'superadmin'].includes(req.profile.role)) {
      const protectedKeys = ['settings', 'products', 'heroSlides', 'ads', 'faqs', 'orders', 'tickets', 'notifications', 'audit', 'categories'];
      if (Array.isArray(incoming.orders)) {
        for (const incomingOrder of incoming.orders) {
          const storedOrder = state.orders.find((order) => order.id === incomingOrder.id);
          if (storedOrder?.status === 'Concluída' && incomingOrder.status !== 'Concluída') {
            throw new Error('Esta encomenda já foi concluída pelo cliente e não pode ser alterada.');
          }
        }
      }
      for (const key of protectedKeys) {
        if (key in incoming) state[key] = incoming[key];
      }
      const deliveryFee = Number(state.settings?.deliveryFee);
      if (!Number.isFinite(deliveryFee) || deliveryFee < 0) return sendError(res, 400, 'Indica uma taxa de entrega válida.');
      state.settings.deliveryFee = deliveryFee;
      const requestedUsers = Array.isArray(incoming.users) ? incoming.users : [];
      const user = requestedUsers.find((item) => item.id === req.user.id);
      if (user) {
        const { error } = await supabase.from('profiles').update({
          name: String(user.name || '').slice(0, 120),
          phone: String(user.phone || '').slice(0, 40)
        }).eq('id', req.user.id);
        if (error) throw error;
      }
      for (const requested of requestedUsers) {
        if (requested.id === req.user.id || !requested.id) continue;
        const { data: target, error: targetError } = await supabase.from('profiles').select('role').eq('id', requested.id).single();
        if (targetError || !target || target.role !== 'customer') continue;
        const blocked = Boolean(requested.blocked);
        const blockReason = String(requested.blockReason || '').trim().slice(0, 1000);
        if (blocked && !blockReason) return sendError(res, 400, 'Indica o motivo do bloqueio do cliente.');
        const { error } = await supabase.from('profiles').update({
          blocked,
          block_reason: blocked ? blockReason : ''
        }).eq('id', requested.id);
        if (error) throw error;
      }
      await storeState(state);
    } else if (req.profile.role === 'customer') {
      await updateCustomerState(state, incoming, req.profile);
    } else {
      return sendError(res, 403, 'Esta conta não tem acesso a estas funcionalidades.');
    }
    return res.json({ ok: true });
  } catch (error) {
    console.error('PUT /api/state:', error.message);
    return sendError(res, 400, localizedStateError(error));
  }
});

app.post('/api/admin/staff', authenticate, async (req, res) => {
  if (req.profile.role !== 'superadmin') return sendError(res, 403, 'Apenas superadministradores podem gerir a equipa.');
  const { email, password, name, phone, role } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || password.length < 8 || typeof name !== 'string' || !name.trim() || !['admin', 'superadmin'].includes(role)) {
    return sendError(res, 400, 'Dados da conta administrativa inválidos.');
  }
  const { data, error } = await supabase.auth.admin.createUser({
    email: String(email).trim().toLowerCase(),
    password,
    email_confirm: true,
    user_metadata: { name: String(name).slice(0, 120), phone: String(phone || '').slice(0, 40) }
  });
  if (error) return sendError(res, 400, localizedAuthError(error));
  const { error: updateError } = await supabase.from('profiles').update({ role }).eq('id', data.user.id);
  if (updateError) return sendError(res, 500, 'Conta criada, mas a função não foi atribuída.');
  await storeState(await getState());
  return res.status(201).json({ ok: true });
});

app.post('/api/admin/upload-image', authenticate, (req, res, next) => {
  imageUpload.single('image')(req, res, (error) => {
    if (error) return sendError(res, 400, 'Escolhe uma imagem válida com no máximo 5 MB.');
    next();
  });
}, async (req, res) => {
  try {
    if (!['admin', 'superadmin'].includes(req.profile.role)) {
      return sendError(res, 403, 'Apenas administradores podem carregar imagens.');
    }
    if (!req.file) return sendError(res, 400, 'Escolhe uma imagem para carregar.');
    const extension = req.file.mimetype === 'image/jpeg' ? '.jpg'
      : req.file.mimetype === 'image/png' ? '.png'
      : req.file.mimetype === 'image/webp' ? '.webp'
      : req.file.mimetype === 'image/gif' ? '.gif'
      : '';
    if (!extension) return sendError(res, 400, 'Formato de imagem não suportado.');
    const bucketName = await ensurePlatformImagesBucket();
    const filePath = `${req.body.folder === 'carousel' ? 'carousel' : 'products'}/${randomUUID()}${extension}`;
    const { error } = await supabase.storage.from(bucketName).upload(filePath, req.file.buffer, {
      contentType: req.file.mimetype,
      upsert: false
    });
    if (error) throw error;
    const { data } = supabase.storage.from(bucketName).getPublicUrl(filePath);
    return res.status(201).json({ url: data.publicUrl });
  } catch (error) {
    console.error('POST /api/admin/upload-image:', error.message);
    return sendError(res, 500, 'Não foi possível carregar a imagem.');
  }
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/favicon.ico', (_req, res) => res.status(204).end());
app.get('/', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/app.js', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'app.js')));
app.get('/styles.css', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'styles.css')));

app.use((error, _req, res, next) => {
  console.error('Erro não tratado:', error.message);
  if (res.headersSent) return next(error);
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
  return sendError(res, status, status === 400
    ? 'O pedido não pôde ser processado. Verifica os dados enviados.'
    : 'Ocorreu um erro ao processar o pedido. Tenta novamente.');
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  app.listen(port, () => console.log(`BurguerBom disponível em http://localhost:${port}`));
}

export default app;
