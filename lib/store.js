import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { menuSections } from "@/lib/menu";
import { serviceHeaders, supabaseProject } from "@/lib/supabase-auth";

const FILE = path.join(process.cwd(), "data", "store.json");

let chain = Promise.resolve();

function locked(work) {
  const run = chain.then(work, work);
  chain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

function checkPassword(password, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const next = scryptSync(password, salt, 32);
  const prev = Buffer.from(hash, "hex");
  if (next.length !== prev.length) return false;
  return timingSafeEqual(next, prev);
}

function seed() {
  const menu = [];
  let sort = 0;
  menuSections.forEach((section) => {
    section.items.forEach((item) => {
      sort += 1;
      menu.push({
        id: `m${sort}`,
        section: section.title,
        tone: section.tone,
        name: item.name,
        detail: item.detail,
        price: item.price,
        diet: item.diet || "",
        sort,
      });
    });
  });

  const inquiries = [
    order("88021", "Amina Hassan", "2026-11-28", "10:30 AM", 2400, "M-Pesa", "pending", "reservation", "0792 111 204", 4),
    order("88022", "David Otieno", "2026-11-28", "1:00 PM", 1800, "Cash", "pending", "reservation", "0732 440 118", 2),
    order("88023", "Grace Wanjiku", "2026-11-27", "7:30 PM", 3200, "Online", "pending", "contact", "0790 220 441", 6),
    order("88024", "Peter Kamau", "2026-11-26", "12:30 PM", 1500, "M-Pesa", "pending", "reservation", "0711 908 332", 3),
    order("88011", "Family lunch", "2026-01-18", "1:00 PM", 86000, "M-Pesa", "accepted", "reservation", "0700 100 201", 8),
    order("88012", "Beach group", "2026-02-14", "2:00 PM", 124000, "Cash", "accepted", "reservation", "0700 100 202", 10),
    order("88013", "Sunday grill", "2026-03-08", "1:30 PM", 151000, "M-Pesa", "accepted", "reservation", "0700 100 203", 12),
    order("88014", "Office lunch", "2026-04-19", "12:00 PM", 142000, "Online", "accepted", "reservation", "0700 100 204", 9),
    order("88015", "Birthday table", "2026-05-22", "6:00 PM", 188000, "M-Pesa", "accepted", "reservation", "0700 100 205", 14),
    order("88016", "Poolside party", "2026-06-13", "3:00 PM", 236000, "Cash", "accepted", "reservation", "0700 100 206", 16),
    order("88017", "July feast", "2026-07-26", "1:00 PM", 402000, "M-Pesa", "accepted", "reservation", "0700 100 207", 20),
    order("88018", "August booking", "2026-08-09", "7:00 PM", 388000, "Online", "accepted", "reservation", "0700 100 208", 18),
    order("88019", "September table", "2026-09-16", "12:30 PM", 426000, "M-Pesa", "accepted", "reservation", "0700 100 209", 15),
    order("88020", "October choma", "2026-10-11", "2:30 PM", 364000, "Cash", "accepted", "reservation", "0700 100 210", 11),
    order("88025", "November dinner", "2026-11-02", "8:00 PM", 210000, "M-Pesa", "accepted", "reservation", "0700 100 211", 7),
    order("88026", "Walk-in cancelled", "2026-05-04", "6:30 PM", 0, "Cash", "rejected", "reservation", "0700 100 212", 2),
  ];

  const staff = [
    { id: "s1", name: "Nyali floor", role: "Service", phone: "0792 268 666", shift: "Day" },
    { id: "s2", name: "Grill station", role: "Kitchen", phone: "0732 521 991", shift: "Day" },
    { id: "s3", name: "Juice bar", role: "Bar", phone: "0792 268 666", shift: "Evening" },
    { id: "s4", name: "Host desk", role: "Reservations", phone: "0732 521 991", shift: "Day" },
  ];

  return {
    settings: {
      restaurantName: "Aberdare",
      adminName: "Aberdare Nyali",
      adminEmail: process.env.ADMIN_EMAIL || "admin@aberdare.test",
      passwordHash: hashPassword(process.env.ADMIN_PASSWORD || "AberdareNyali"),
    },
    sessions: [],
    menu,
    inquiries,
    staff,
    transactions: inquiries
      .filter((item) => item.status === "accepted" && item.amount > 0)
      .map((item) => ({
        id: `t${item.id}`,
        inquiryId: item.id,
        customerName: item.customerName,
        amount: item.amount,
        paymentType: item.paymentType,
        createdAt: item.createdAt,
      })),
  };
}

function order(id, name, day, time, amount, payment, status, kind, phone, guests) {
  return {
    id,
    source: "desk",
    kind,
    customerName: name,
    email: "",
    phone,
    subject: kind === "contact" ? "Table enquiry" : "Reservation",
    message: kind === "contact" ? "Please confirm this booking." : "",
    guests,
    visitDate: day,
    visitTime: time,
    amount,
    paymentType: payment,
    status,
    createdAt: `${day}T08:00:00.000Z`,
  };
}

function withSource(item) {
  if (item.source === "website" || item.source === "desk") return item;
  return { ...item, source: /^880\d{2}$/.test(String(item.id)) ? "desk" : "website" };
}

async function readFileStore() {
  try {
    const raw = await readFile(FILE, "utf8");
    const data = JSON.parse(raw);
    data.inquiries = (data.inquiries || []).map(withSource);
    return data;
  } catch {
    const data = seed();
    try {
      await mkdir(path.dirname(FILE), { recursive: true });
      await writeFile(FILE, JSON.stringify(data, null, 2));
    } catch {
      // Vercel cannot write the project folder. The public menu still renders from the seed.
    }
    return data;
  }
}

async function writeFileStore(data) {
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify(data, null, 2));
}

function supabaseOn() {
  return Boolean(supabaseProject());
}

async function sb(pathname, options = {}) {
  const cfg = supabaseProject();
  const response = await fetch(`${cfg.url}/rest/v1/${pathname}`, {
    method: options.method || "GET",
    headers: {
      ...serviceHeaders(),
      Prefer: options.prefer || "return=representation",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(await response.text());
  }
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

function fromInquiry(row) {
  return withSource({
    id: row.id,
    source: row.source,
    kind: row.kind,
    customerName: row.customer_name,
    email: row.email || "",
    phone: row.phone || "",
    subject: row.subject || "",
    message: row.message || "",
    guests: row.guests,
    visitDate: row.visit_date || "",
    visitTime: row.visit_time || "",
    amount: row.amount || 0,
    paymentType: row.payment_type || "",
    status: row.status,
    createdAt: row.created_at,
  });
}

function toInquiry(item) {
  return {
    id: item.id,
    source: item.source || "website",
    kind: item.kind,
    customer_name: item.customerName,
    email: item.email,
    phone: item.phone,
    subject: item.subject,
    message: item.message,
    guests: item.guests,
    visit_date: item.visitDate,
    visit_time: item.visitTime,
    amount: item.amount,
    payment_type: item.paymentType,
    status: item.status,
    created_at: item.createdAt,
  };
}

let seedingMenu = null;

function ensureSupabase() {
  if (seedingMenu) return seedingMenu;
  seedingMenu = fillEmptyMenu().finally(() => {
    seedingMenu = null;
  });
  return seedingMenu;
}

async function fillEmptyMenu() {
  const data = seed();
  await sb("app_settings", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: {
      id: 1,
      restaurant_name: data.settings.restaurantName,
      admin_name: data.settings.adminName,
      admin_email: data.settings.adminEmail,
      password_hash: data.settings.passwordHash,
    },
  });
  await sb("menu_items", { method: "POST", prefer: "return=minimal", body: data.menu.map((item) => ({
    id: item.id,
    section: item.section,
    tone: item.tone,
    name: item.name,
    detail: item.detail,
    price: item.price,
    diet: item.diet,
    sort: item.sort,
  })) });
}

async function readSupabase() {
  const [settings, menu, inquiries, staff, transactions] = await Promise.all([
    sb("app_settings?id=eq.1&select=*"),
    sb("menu_items?select=*&order=sort.asc"),
    sb("inquiries?select=*&order=created_at.desc"),
    sb("staff?select=*&order=name.asc"),
    sb("transactions?select=*&order=created_at.desc"),
  ]);
  const row = settings?.[0] || {};
  if (!menu?.length) ensureSupabase().then(() => clearDeskCache()).catch(() => {});
  return {
    settings: {
      restaurantName: row.restaurant_name || "Aberdare",
      adminName: row.admin_name || "Aberdare Nyali",
      adminEmail: row.admin_email || "",
      passwordHash: row.password_hash || "",
    },
    menu: (menu || []).map((item) => ({
      id: item.id,
      section: item.section,
      tone: item.tone,
      name: item.name,
      detail: item.detail,
      price: item.price,
      diet: item.diet || "",
      sort: item.sort,
    })),
    inquiries: (inquiries || []).map(fromInquiry),
    staff: staff || [],
    transactions: (transactions || []).map((item) => ({
      id: item.id,
      inquiryId: item.inquiry_id,
      customerName: item.customer_name,
      amount: item.amount,
      paymentType: item.payment_type,
      createdAt: item.created_at,
    })),
  };
}

export function databaseMode() {
  return supabaseOn() ? "supabase" : "local";
}

function rowsToSections(menu) {
  const sections = [];
  (menu || []).forEach((item) => {
    let section = sections.find((entry) => entry.title === item.section);
    if (!section) {
      section = { title: item.section, tone: item.tone || "gold", items: [] };
      sections.push(section);
    }
    section.items.push({
      id: item.id,
      name: item.name,
      detail: item.detail,
      price: item.price,
      diet: item.diet,
    });
  });
  return sections;
}

function websiteMenu() {
  const menu = [];
  let sort = 0;
  menuSections.forEach((section) => {
    section.items.forEach((item) => {
      sort += 1;
      menu.push({
        id: `m${sort}`,
        section: section.title,
        tone: section.tone || "gold",
        name: item.name,
        detail: item.detail || "",
        price: item.price,
        diet: item.diet || "",
        sort,
      });
    });
  });
  return menu;
}

export async function getMenuSections() {
  try {
    if (!supabaseOn()) {
      const data = await readFileStore();
      const sections = rowsToSections(data.menu);
      return sections.length ? sections : menuSections;
    }
    const rows = await sb("menu_items?select=*&order=sort.asc");
    const sections = rowsToSections(rows);
    return sections.length ? sections : menuSections;
  } catch {
    return menuSections;
  }
}

function friendlyDbError(error) {
  const raw = String(error?.message || "").replace(/\s+/g, " ").trim();
  if (/timeout|aborted/i.test(raw)) {
    return "Supabase did not answer. Check SUPABASE_URL on Vercel, then reload.";
  }
  if (/schema cache|does not exist|PGRST205|Could not find the table/i.test(raw)) {
    return "The Supabase tables are not there yet. In Supabase, open the SQL editor, run supabase/schema.sql, then reload.";
  }
  if (/Expected 3 parts in JWT|PGRST301|Invalid JWT|Invalid API key/i.test(raw)) {
    return "Supabase did not accept the secret key. Use the sb_secret_ key from Project Settings → API Keys, save it on Vercel, and redeploy.";
  }
  if (/row-level security|permission denied/i.test(raw)) {
    return "Supabase blocked the tables. Run supabase/schema.sql in the SQL editor, then reload.";
  }
  return raw.startsWith("<") ? "The database could not be read." : (raw.slice(0, 220) || "The database could not be read.");
}

function emptyDesk(databaseError) {
  return {
    source: databaseMode(),
    settings: {
      restaurantName: "Aberdare",
      adminName: "Aberdare Nyali",
      adminEmail: "",
    },
    menu: websiteMenu(),
    inquiries: [],
    staff: [],
    transactions: [],
    databaseError,
  };
}

let deskCache = null;
let deskAt = 0;
let deskFlight = null;

function clearDeskCache() {
  deskCache = null;
  deskAt = 0;
}

async function loadDesk() {
  try {
    const data = supabaseOn() ? await readSupabase() : await readFileStore();
    const result = {
      source: databaseMode(),
      settings: {
        restaurantName: data.settings.restaurantName,
        adminName: data.settings.adminName,
        adminEmail: data.settings.adminEmail,
      },
      menu: data.menu?.length ? data.menu : websiteMenu(),
      inquiries: data.inquiries || [],
      staff: data.staff || [],
      transactions: data.transactions || [],
      databaseError: "",
    };
    deskCache = result;
    deskAt = Date.now();
    return result;
  } catch (error) {
    return emptyDesk(friendlyDbError(error));
  }
}

export async function getAdminState() {
  if (deskCache && Date.now() - deskAt < 12000) return deskCache;
  if (!deskFlight) {
    deskFlight = loadDesk().finally(() => {
      deskFlight = null;
    });
  }
  return deskFlight;
}

export async function createInquiry(input) {
  clearDeskCache();
  const item = {
    id: `i${Date.now().toString(36)}`,
    source: "website",
    kind: input.kind === "reservation" ? "reservation" : "contact",
    customerName: input.customerName,
    email: input.email || "",
    phone: input.phone || "",
    subject: input.subject || "",
    message: input.message || "",
    guests: Number(input.guests) || null,
    visitDate: input.visitDate || new Date().toISOString().slice(0, 10),
    visitTime: input.visitTime || "",
    amount: Number(input.amount) || 0,
    paymentType: input.paymentType || "Unpaid",
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  if (supabaseOn()) {
    await sb("inquiries", { method: "POST", prefer: "return=minimal", body: toInquiry(item) });
    return item;
  }
  return locked(async () => {
    const data = await readFileStore();
    data.inquiries.unshift(item);
    await writeFileStore(data);
    return item;
  });
}

export async function updateInquiry(id, patch) {
  clearDeskCache();
  const apply = (item) => {
    const next = { ...item, ...patch, id: item.id };
    return next;
  };
  if (supabaseOn()) {
    const current = await sb(`inquiries?id=eq.${id}&select=*`);
    if (!current?.[0]) return null;
    const next = apply(fromInquiry(current[0]));
    await sb(`inquiries?id=eq.${id}`, { method: "PATCH", prefer: "return=minimal", body: toInquiry(next) });
    if (next.status === "accepted" && next.amount > 0) {
      const existing = await sb(`transactions?inquiry_id=eq.${id}&select=id`);
      if (!existing?.length) {
        await sb("transactions", {
          method: "POST",
          prefer: "return=minimal",
          body: {
            id: `t${id}`,
            inquiry_id: id,
            customer_name: next.customerName,
            amount: next.amount,
            payment_type: next.paymentType,
            created_at: new Date().toISOString(),
          },
        });
      }
    }
    return next;
  }
  return locked(async () => {
    const data = await readFileStore();
    const index = data.inquiries.findIndex((item) => item.id === id);
    if (index < 0) return null;
    data.inquiries[index] = apply(data.inquiries[index]);
    const next = data.inquiries[index];
    if (next.status === "accepted" && next.amount > 0 && !data.transactions.some((item) => item.inquiryId === id)) {
      data.transactions.unshift({
        id: `t${id}`,
        inquiryId: id,
        customerName: next.customerName,
        amount: next.amount,
        paymentType: next.paymentType,
        createdAt: new Date().toISOString(),
      });
    }
    await writeFileStore(data);
    return next;
  });
}

export async function updateMenuItem(id, patch) {
  clearDeskCache();
  if (supabaseOn()) {
    const body = {};
    if (patch.name != null) body.name = patch.name;
    if (patch.detail != null) body.detail = patch.detail;
    if (patch.price != null) body.price = patch.price;
    if (patch.section != null) body.section = patch.section;
    if (patch.diet != null) body.diet = patch.diet;
    const rows = await sb(`menu_items?id=eq.${id}`, { method: "PATCH", body });
    return rows?.[0] || null;
  }
  return locked(async () => {
    const data = await readFileStore();
    const item = data.menu.find((entry) => entry.id === id);
    if (!item) return null;
    Object.assign(item, patch);
    await writeFileStore(data);
    return item;
  });
}

export async function createMenuItem(input) {
  clearDeskCache();
  const item = {
    id: `m${Date.now().toString(36)}`,
    section: input.section || "From the grill",
    tone: input.section === "Garden and juice" ? "green" : "gold",
    name: input.name,
    detail: input.detail || "",
    price: input.price,
    diet: input.diet || "",
    sort: Date.now(),
  };
  if (supabaseOn()) {
    await sb("menu_items", { method: "POST", prefer: "return=minimal", body: item });
    return item;
  }
  return locked(async () => {
    const data = await readFileStore();
    data.menu.push(item);
    await writeFileStore(data);
    return item;
  });
}

export async function deleteMenuItem(id) {
  clearDeskCache();
  if (supabaseOn()) {
    await sb(`menu_items?id=eq.${id}`, { method: "DELETE", prefer: "return=minimal" });
    return true;
  }
  return locked(async () => {
    const data = await readFileStore();
    data.menu = data.menu.filter((item) => item.id !== id);
    await writeFileStore(data);
    return true;
  });
}

export async function createStaff(input) {
  clearDeskCache();
  const item = {
    id: `s${Date.now().toString(36)}`,
    name: input.name,
    role: input.role || "Service",
    phone: input.phone || "",
    shift: input.shift || "Day",
  };
  if (supabaseOn()) {
    await sb("staff", { method: "POST", prefer: "return=minimal", body: item });
    return item;
  }
  return locked(async () => {
    const data = await readFileStore();
    data.staff.push(item);
    await writeFileStore(data);
    return item;
  });
}

export async function deleteStaff(id) {
  clearDeskCache();
  if (supabaseOn()) {
    await sb(`staff?id=eq.${id}`, { method: "DELETE", prefer: "return=minimal" });
    return true;
  }
  return locked(async () => {
    const data = await readFileStore();
    data.staff = data.staff.filter((item) => item.id !== id);
    await writeFileStore(data);
    return true;
  });
}

export async function saveSettings(patch) {
  clearDeskCache();
  if (supabaseOn()) {
    const body = {};
    if (patch.restaurantName) body.restaurant_name = patch.restaurantName;
    if (patch.adminName) body.admin_name = patch.adminName;
    if (patch.adminEmail) body.admin_email = patch.adminEmail;
    await sb("app_settings?id=eq.1", { method: "PATCH", prefer: "return=minimal", body });
    return true;
  }
  return locked(async () => {
    const data = await readFileStore();
    if (patch.restaurantName) data.settings.restaurantName = patch.restaurantName;
    if (patch.adminName) data.settings.adminName = patch.adminName;
    if (patch.adminEmail) data.settings.adminEmail = patch.adminEmail;
    if (patch.password && !supabaseOn()) data.settings.passwordHash = hashPassword(patch.password);
    await writeFileStore(data);
    return true;
  });
}

export async function login(email, password) {
  const openSession = async (data, persist) => {
    if (email.trim().toLowerCase() !== data.settings.adminEmail.toLowerCase()) return null;
    if (!checkPassword(password, data.settings.passwordHash)) return null;
    const token = randomBytes(24).toString("hex");
    if (persist) await persist(token);
    return {
      token,
      name: data.settings.adminName,
      email: data.settings.adminEmail,
    };
  };
  if (supabaseOn()) {
    const data = await readSupabase();
    return openSession(data, async (token) => {
      await sb("admin_sessions", {
        method: "POST",
        prefer: "return=minimal",
        body: { token, created_at: new Date().toISOString() },
      });
    });
  }
  return locked(async () => {
    const data = await readFileStore();
    return openSession(data, async (token) => {
      data.sessions.push({ token, createdAt: new Date().toISOString() });
      await writeFileStore(data);
    });
  });
}

export async function readSession(token) {
  if (!token) return null;
  if (supabaseOn()) {
    const rows = await sb(`admin_sessions?token=eq.${token}&select=token`);
    if (!rows?.length) return null;
    const data = await readSupabase();
    return { name: data.settings.adminName, email: data.settings.adminEmail };
  }
  const data = await readFileStore();
  if (!data.sessions.some((item) => item.token === token)) return null;
  return { name: data.settings.adminName, email: data.settings.adminEmail };
}

export async function logout(token) {
  if (!token) return;
  if (supabaseOn()) {
    await sb(`admin_sessions?token=eq.${token}`, { method: "DELETE", prefer: "return=minimal" });
    return;
  }
  await locked(async () => {
    const data = await readFileStore();
    data.sessions = data.sessions.filter((item) => item.token !== token);
    await writeFileStore(data);
  });
}
