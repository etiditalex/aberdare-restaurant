"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { images, photo } from "@/lib/site";
import "@/app/admin/admin.css";

const NAV = [
  ["dashboard", "Dashboard", "/admin"],
  ["orders", "My Orders", "/admin/orders"],
  ["inquiries", "Inquiries", "/admin/inquiries"],
  ["menu", "Menu Items", "/admin/menu"],
  ["staff", "My Staff", "/admin/staff"],
  ["transactions", "Transactions", "/admin/transactions"],
  ["reports", "Reports", "/admin/reports"],
  ["settings", "Settings", "/admin/settings"],
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let rememberedDesk = null;
let rememberedAt = 0;

export default function AdminScreen() {
  const pathname = usePathname();
  const router = useRouter();
  const view = pathname === "/admin" ? "dashboard" : pathname.split("/")[2] || "dashboard";
  const [state, setState] = useState(rememberedDesk);
  const [query, setQuery] = useState("");
  const [dark, setDark] = useState(false);
  const [bell, setBell] = useState(false);
  const [who, setWho] = useState(false);
  const [range, setRange] = useState(8);
  const [detail, setDetail] = useState(null);
  const [notice, setNotice] = useState("");
  const [problem, setProblem] = useState("");

  async function load(force = false) {
    if (!force && rememberedDesk && Date.now() - rememberedAt < 20000) {
      setState(rememberedDesk);
      return;
    }
    try {
      const response = await fetch("/api/admin/state");
      const data = await response.json().catch(() => null);
      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok || !data?.settings || !Array.isArray(data.inquiries)) {
        setProblem(data?.error || "The desk could not load.");
        return;
      }
      setProblem("");
      rememberedDesk = data;
      rememberedAt = Date.now();
      setState(data);
    } catch {
      setProblem("The desk could not load.");
    }
  }

  useEffect(() => {
    try {
      setDark(window.localStorage.getItem("aberdare-admin-theme") === "dark");
    } catch {
      // The desk still opens when the browser blocks storage.
    }
    load();
  }, []);

  function toggleTheme() {
    setDark((value) => {
      window.localStorage.setItem("aberdare-admin-theme", value ? "light" : "dark");
      return !value;
    });
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function setStatus(id, status) {
    await fetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setNotice(status === "accepted" ? "Order accepted." : "Order rejected.");
    await load(true);
  }

  if (!state) {
    return (
      <main className="admin">
        <p>{problem || "Loading the kitchen desk…"}</p>
        {problem ? <button className="act accept" type="button" onClick={load}>Try again</button> : null}
      </main>
    );
  }

  const pending = state.inquiries.filter((item) => item.source === "website" && item.status === "pending");
  const filtered = state.inquiries.filter((item) => {
    const haystack = `${item.id} ${item.customerName} ${item.phone} ${item.email} ${item.subject} ${item.message} ${item.kind}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });

  return (
    <main className={`admin ${dark ? "is-dark" : ""}`}>
      <div className="admin-frame">
        <aside className="admin-side">
          <Link href="/admin" className="brand-lockup">
            <img src={photo(images.logo, 200)} alt="" />
            {state.settings.restaurantName}
          </Link>
          <nav className="side-nav">
            {NAV.map(([id, label, href]) => (
              <Link key={id} href={href} className={`side-link ${view === id ? "active" : ""}`}>
                <NavIcon name={id} />
                {label}
              </Link>
            ))}
          </nav>
          <button className="side-out" type="button" onClick={logout}>
            Log Out
          </button>
        </aside>
        <section className="admin-main">
          <header className="admin-top">
            <label className="admin-search">
              <NavIcon name="search" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search"
                aria-label="Search"
              />
            </label>
            <div className="top-tools">
              <div className="who">
                <button type="button" onClick={() => { setWho((open) => !open); setBell(false); }}>
                  <img className="avatar" src={photo(images.logo, 120)} alt="" />
                  {state.admin.name}
                  <span aria-hidden="true">▾</span>
                </button>
                {who ? (
                  <div className="popover">
                    <button type="button" onClick={logout}>Log out</button>
                    <Link href="/">View the website</Link>
                  </div>
                ) : null}
              </div>
              <div className="who">
                <button className="bell" type="button" aria-label="Notifications" onClick={() => { setBell((open) => !open); setWho(false); }}>
                  <NavIcon name="bell" />
                  {pending.length ? <span className="bell-count">{pending.length}</span> : null}
                </button>
                {bell ? (
                  <div className="popover">
                    {pending.length ? pending.slice(0, 5).map((item) => (
                      <button key={item.id} type="button" onClick={() => { setDetail(item); setBell(false); }}>
                        {item.customerName}
                      </button>
                    )) : <button type="button">No new enquiries</button>}
                  </div>
                ) : null}
              </div>
              <button className="theme-btn" type="button" aria-label="Dark mode" onClick={toggleTheme}>
                <NavIcon name="moon" />
              </button>
            </div>
          </header>
          <div className="admin-content">
            {state.databaseError ? <p className="desk-error">{state.databaseError}</p> : null}
            {notice ? <p>{notice}</p> : null}
            {view === "dashboard" ? (
              <Dashboard
                state={state}
                rows={filtered.filter((item) => item.source !== "website" && item.status === "pending").slice(0, 4)}
                range={range}
                setRange={setRange}
                onStatus={setStatus}
                onView={setDetail}
              />
            ) : null}
            {view === "orders" ? <Orders rows={filtered.filter((item) => item.source !== "website")} onStatus={setStatus} onView={setDetail} /> : null}
            {view === "inquiries" ? <Inquiries rows={filtered.filter((item) => item.source === "website")} onStatus={setStatus} onView={setDetail} /> : null}
            {view === "menu" ? <MenuDesk items={state.menu} query={query} onChange={() => load(true)} /> : null}
            {view === "staff" ? <StaffDesk people={state.staff} onChange={() => load(true)} /> : null}
            {view === "transactions" ? <Transactions rows={state.transactions} query={query} /> : null}
            {view === "reports" ? <Reports state={state} /> : null}
            {view === "settings" ? <Settings state={state} onChange={() => load(true)} /> : null}
          </div>
        </section>
      </div>
      {detail ? <Detail item={detail} onClose={() => setDetail(null)} /> : null}
    </main>
  );
}

function Dashboard({ state, rows, range, setRange, onStatus, onView }) {
  const revenue = monthTotals(state.inquiries, 12, "amount");
  const orders = monthTotals(state.inquiries, range, "count");
  const accepted = state.inquiries.filter((item) => item.status === "accepted");
  const revenueSum = accepted.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  return (
    <>
      <h1>Dashboard</h1>
      <section className="stat-grid">
        <Stat icon="revenue" label="Total Revenue" value={money(revenueSum)} />
        <Stat icon="orders" label="Total Orders" value={state.inquiries.length.toLocaleString("en-KE")} />
        <Stat icon="menu" label="Total Menu" value={state.menu.length} />
        <Stat icon="staff" label="Total Staff" value={state.staff.length} />
      </section>
      <section className="chart-grid">
        <article className="chart-card">
          <div className="card-head">
            <h2>Total Revenue</h2>
            <span>This year</span>
          </div>
          <AreaChart values={revenue.values} labels={revenue.labels} />
        </article>
        <article className="chart-card">
          <div className="card-head">
            <h2>Total Orders</h2>
            <select value={range} onChange={(event) => setRange(Number(event.target.value))} aria-label="Order range">
              <option value={8}>Last 8 Months</option>
              <option value={6}>Last 6 Months</option>
              <option value={12}>This year</option>
            </select>
          </div>
          <BarChart values={orders.values} labels={orders.labels} />
        </article>
      </section>
      <article className="table-card">
        <div className="card-head">
          <h2>New Orders</h2>
          <span>Pending</span>
        </div>
        <OrderTable rows={rows} onStatus={onStatus} onView={onView} />
        <Link className="see-all" href="/admin/orders">See All</Link>
      </article>
    </>
  );
}

function Orders({ rows, onStatus, onView }) {
  return (
    <>
      <h1>My Orders</h1>
      <article className="table-card">
        <OrderTable rows={rows} onStatus={onStatus} onView={onView} />
      </article>
    </>
  );
}

function Inquiries({ rows, onStatus, onView }) {
  const [kind, setKind] = useState("all");
  const shown = rows.filter((row) => (kind === "all" ? true : row.kind === kind));
  const contacts = rows.filter((row) => row.kind === "contact").length;
  const reservations = rows.filter((row) => row.kind === "reservation").length;
  const waiting = rows.filter((row) => row.status === "pending").length;
  return (
    <>
      <h1>Inquiries</h1>
      <section className="stat-grid">
        <Stat icon="inquiries" label="Contact messages" value={contacts} />
        <Stat icon="orders" label="Reservations" value={reservations} />
        <Stat icon="bell" label="Still pending" value={waiting} />
      </section>
      <article className="table-card">
        <div className="card-head">
          <h2>From the website</h2>
          <select value={kind} onChange={(event) => setKind(event.target.value)} aria-label="Inquiry type">
            <option value="all">All inquiries</option>
            <option value="contact">Contact messages</option>
            <option value="reservation">Reservations</option>
          </select>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Subject</th>
                <th>Message</th>
                <th>Received</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {shown.length ? shown.map((row) => (
                <tr key={row.id}>
                  <td>{row.kind === "reservation" ? "Reservation" : "Contact"}</td>
                  <td>{row.customerName}</td>
                  <td>{row.phone || "—"}</td>
                  <td>{row.email || "—"}</td>
                  <td>{row.subject || "—"}</td>
                  <td className="note">{row.message || (row.guests ? `${row.guests} guests` : "—")}</td>
                  <td>{prettyDate(row.createdAt)}</td>
                  <td>{labelStatus(row.status)}</td>
                  <td>
                    <div className="actions">
                      <button className="act reject" type="button" disabled={row.status === "rejected"} onClick={() => onStatus(row.id, "rejected")}>Reject</button>
                      <button className="act accept" type="button" disabled={row.status === "accepted"} onClick={() => onStatus(row.id, "accepted")}>Accept</button>
                      <button className="act view" type="button" aria-label="View inquiry" onClick={() => onView(row)}>
                        <NavIcon name="eye" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={9}>No website inquiries yet. Messages from the contact and reservation forms will appear here.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </article>
    </>
  );
}

function OrderTable({ rows, onStatus, onView }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer Name</th>
            <th>Date</th>
            <th>Time</th>
            <th>Amount</th>
            <th>Payment Type</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>#{row.id.replace(/\D/g, "").slice(-5) || row.id}</td>
              <td>{row.customerName}</td>
              <td>{prettyDate(row.visitDate || row.createdAt)}</td>
              <td>{row.visitTime || "—"}</td>
              <td>{row.amount ? money(row.amount) : "—"}</td>
              <td>{row.paymentType || "—"}</td>
              <td>{labelStatus(row.status)}</td>
              <td>
                <div className="actions">
                  <button className="act reject" type="button" disabled={row.status === "rejected"} onClick={() => onStatus(row.id, "rejected")}>Reject</button>
                  <button className="act accept" type="button" disabled={row.status === "accepted"} onClick={() => onStatus(row.id, "accepted")}>Accept</button>
                  <button className="act view" type="button" aria-label="View order" onClick={() => onView(row)}>
                    <NavIcon name="eye" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MenuDesk({ items, query, onChange }) {
  const [draft, setDraft] = useState({ section: "From the grill", name: "", price: "", detail: "" });
  const shown = items.filter((item) => `${item.name} ${item.section}`.toLowerCase().includes(query.toLowerCase()));
  const sections = [...new Set(shown.map((item) => item.section))];

  async function addDish(event) {
    event.preventDefault();
    await fetch("/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...draft, price: draft.price.includes("/") ? draft.price : `${draft.price}/-` }),
    });
    setDraft({ ...draft, name: "", price: "", detail: "" });
    onChange();
  }

  async function savePrice(item, price) {
    await fetch(`/api/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: price.includes("/") ? price : `${price}/-` }),
    });
    onChange();
  }

  async function remove(id) {
    await fetch(`/api/menu/${id}`, { method: "DELETE" });
    onChange();
  }

  return (
    <div className="menu-admin">
      <h1>Menu Items</h1>
      <article className="panel-card">
        <form className="inline-form" onSubmit={addDish}>
          <select value={draft.section} onChange={(event) => setDraft({ ...draft, section: event.target.value })}>
            {["From the grill", "Fish", "Rice and sides", "Garden and juice", "Something sweet"].map((section) => (
              <option key={section}>{section}</option>
            ))}
          </select>
          <input required placeholder="Dish" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          <input required placeholder="Price" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} />
          <input placeholder="Description" value={draft.detail} onChange={(event) => setDraft({ ...draft, detail: event.target.value })} />
          <button type="submit">Add</button>
        </form>
        {sections.map((section) => (
          <section key={section}>
            <h3>{section}</h3>
            {shown.filter((item) => item.section === section).map((item) => (
              <PriceRow key={item.id} item={item} onSave={savePrice} onRemove={remove} />
            ))}
          </section>
        ))}
      </article>
    </div>
  );
}

function PriceRow({ item, onSave, onRemove }) {
  const [price, setPrice] = useState(item.price);
  return (
    <div className="price-edit" style={{ marginBottom: 8 }}>
      <strong style={{ flex: 1 }}>{item.name}</strong>
      <input aria-label={`${item.name} price`} value={price} onChange={(event) => setPrice(event.target.value)} />
      <button type="button" onClick={() => onSave(item, price)}>Save</button>
      <button type="button" onClick={() => onRemove(item.id)}>Remove</button>
    </div>
  );
}

function StaffDesk({ people, onChange }) {
  const [draft, setDraft] = useState({ name: "", role: "Service", phone: "", shift: "Day" });
  async function add(event) {
    event.preventDefault();
    await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    setDraft({ ...draft, name: "", phone: "" });
    onChange();
  }
  return (
    <>
      <h1>My Staff</h1>
      <article className="panel-card">
        <form className="inline-form" onSubmit={add}>
          <input required placeholder="Name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          <input placeholder="Role" value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value })} />
          <input placeholder="Phone" value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} />
          <input placeholder="Shift" value={draft.shift} onChange={(event) => setDraft({ ...draft, shift: event.target.value })} />
          <button type="submit">Add</button>
        </form>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Role</th><th>Phone</th><th>Shift</th><th></th></tr>
            </thead>
            <tbody>
              {people.map((person) => (
                <tr key={person.id}>
                  <td>{person.name}</td>
                  <td>{person.role}</td>
                  <td>{person.phone}</td>
                  <td>{person.shift}</td>
                  <td><button className="act reject" type="button" onClick={async () => { await fetch(`/api/staff/${person.id}`, { method: "DELETE" }); onChange(); }}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </>
  );
}

function Transactions({ rows, query }) {
  const shown = rows.filter((item) => item.customerName.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <h1>Transactions</h1>
      <article className="table-card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Receipt</th><th>Customer</th><th>Date</th><th>Amount</th><th>Payment Type</th></tr>
            </thead>
            <tbody>
              {shown.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.customerName}</td>
                  <td>{prettyDate(row.createdAt)}</td>
                  <td>{money(row.amount)}</td>
                  <td>{row.paymentType}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </>
  );
}

function Reports({ state }) {
  const revenue = monthTotals(state.inquiries, 12, "amount");
  const pending = state.inquiries.filter((item) => item.status === "pending").length;
  const accepted = state.inquiries.filter((item) => item.status === "accepted").length;
  const rejected = state.inquiries.filter((item) => item.status === "rejected").length;
  return (
    <>
      <h1>Reports</h1>
      <section className="stat-grid">
        <Stat icon="orders" label="Pending" value={pending} />
        <Stat icon="revenue" label="Accepted" value={accepted} />
        <Stat icon="menu" label="Rejected" value={rejected} />
        <Stat icon="staff" label="Dishes" value={state.menu.length} />
      </section>
      <article className="chart-card" style={{ marginTop: 16 }}>
        <div className="card-head"><h2>Revenue this year</h2></div>
        <AreaChart values={revenue.values} labels={revenue.labels} />
      </article>
    </>
  );
}

function Settings({ state, onChange }) {
  const [form, setForm] = useState({
    restaurantName: state.settings.restaurantName,
    adminName: state.settings.adminName,
    adminEmail: state.settings.adminEmail,
  });
  const [logins, setLogins] = useState([]);
  const [authMode, setAuthMode] = useState(state.source === "supabase" ? "supabase" : "local");
  const [draft, setDraft] = useState({ name: "", email: "", password: "" });
  const [notice, setNotice] = useState("");
  const [problem, setProblem] = useState("");

  async function loadLogins() {
    const response = await fetch("/api/users");
    if (!response.ok) return;
    const data = await response.json();
    setAuthMode(data.auth || "local");
    setLogins(data.users || []);
  }

  useEffect(() => {
    loadLogins();
  }, []);

  async function save(event) {
    event.preventDefault();
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    onChange();
  }

  async function addLogin(event) {
    event.preventDefault();
    setNotice("");
    setProblem("");
    const response = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const data = await response.json();
    if (!response.ok) {
      setProblem(data.error || "The login could not be created.");
      return;
    }
    setDraft({ name: "", email: "", password: "" });
    setNotice(`${data.user.email} can sign in with that email and password.`);
    loadLogins();
  }

  return (
    <>
      <h1>Settings</h1>
      <div className="stack">
        <article className="panel-card">
          <p>Database: {state.source === "supabase" ? "Supabase" : "Local file, ready for Supabase"}</p>
          <form className="settings-form" onSubmit={save}>
            <input value={form.restaurantName} onChange={(event) => setForm({ ...form, restaurantName: event.target.value })} aria-label="Restaurant name" />
            <input value={form.adminName} onChange={(event) => setForm({ ...form, adminName: event.target.value })} aria-label="Admin name" />
            <input value={form.adminEmail} onChange={(event) => setForm({ ...form, adminEmail: event.target.value })} aria-label="Admin email" />
            <button type="submit">Save</button>
          </form>
        </article>
        <article className="panel-card">
          <div className="card-head"><h2>Dashboard logins</h2></div>
          <p className="desk-note">
            {authMode === "supabase"
              ? "Create the first admin in Supabase under Authentication, Users. The email is the username. Add further logins here."
              : "Connect SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, then create the first admin in Supabase Authentication. The email is the username."}
          </p>
          {notice ? <p className="desk-ok">{notice}</p> : null}
          {problem ? <p className="desk-error">{problem}</p> : null}
          <form className="settings-form" onSubmit={addLogin}>
            <input placeholder="Name" aria-label="New user name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
            <input required type="email" placeholder="Email" aria-label="New user email" autoComplete="off" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} />
            <input required type="password" placeholder="Password" aria-label="New user password" autoComplete="new-password" value={draft.password} onChange={(event) => setDraft({ ...draft, password: event.target.value })} />
            <button type="submit" disabled={authMode !== "supabase"}>Add login</button>
          </form>
          {logins.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Created</th></tr>
                </thead>
                <tbody>
                  {logins.map((user) => (
                    <tr key={user.id}>
                      <td>{user.name || "—"}</td>
                      <td>{user.email}</td>
                      <td>{prettyDate(user.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </article>
      </div>
    </>
  );
}

function Detail({ item, onClose }) {
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <h2>{item.customerName}</h2>
        <p>#{item.id} · {labelStatus(item.status)} · {item.kind}</p>
        <p>{prettyDate(item.visitDate || item.createdAt)} {item.visitTime}</p>
        <p>{item.phone} {item.email}</p>
        <p>{item.guests ? `${item.guests} guests` : item.subject}</p>
        <p>{item.message}</p>
        <p>{item.amount ? money(item.amount) : "No amount yet"} · {item.paymentType}</p>
        <button className="act accept" type="button" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }) {
  return (
    <article className="stat-card">
      <span className="stat-icon"><NavIcon name={icon} /></span>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function AreaChart({ values, labels }) {
  const width = 640;
  const height = 220;
  const max = Math.max(...values, 1);
  const step = width / Math.max(values.length - 1, 1);
  const points = values.map((value, index) => [index * step, height - 28 - (value / max) * 160]);
  const line = points.map((point, index) => `${index ? "L" : "M"}${point[0]},${point[1]}`).join(" ");
  const peak = points.reduce((best, point, index) => (values[index] > values[best] ? index : best), 0);
  return (
    <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img">
      <defs>
        <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0d824" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#f0d824" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <path d={`${line} L${width},${height - 24} L0,${height - 24} Z`} fill="url(#rev)" />
      <path d={line} fill="none" stroke="#c9a400" strokeWidth="3" />
      <circle cx={points[peak][0]} cy={points[peak][1]} r="6" fill="#fff" stroke="#f0d824" strokeWidth="3" />
      <g transform={`translate(${Math.min(points[peak][0] - 18, width - 70)},${points[peak][1] - 36})`}>
        <rect className="tip" width="54" height="26" rx="8" />
        <text x="27" y="17" textAnchor="middle" fontSize="12" fill="#1d1d1f">{values[peak]}</text>
      </g>
      {labels.map((label, index) => (
        <text key={label} x={index * step} y={height - 4} fontSize="11" fill="#8e909a">{label}</text>
      ))}
    </svg>
  );
}

function BarChart({ values, labels }) {
  const width = 460;
  const height = 220;
  const max = Math.max(...values, 1);
  const gap = width / values.length;
  const peak = values.reduce((best, value, index) => (value > values[best] ? index : best), 0);
  return (
    <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img">
      {values.map((value, index) => {
        const bar = (value / max) * 150;
        const x = index * gap + 18;
        const y = height - 28 - bar;
        return (
          <g key={labels[index]}>
            <rect x={x} y={y} width="22" height={bar} rx="7" fill={index === peak ? "#f0d824" : "#54d830"} />
            {index === peak ? (
              <g transform={`translate(${x - 10},${y - 32})`}>
                <rect className="tip" width="46" height="24" rx="8" />
                <text x="23" y="16" textAnchor="middle" fontSize="12" fill="#1d1d1f">{value}</text>
              </g>
            ) : null}
            <text x={x + 11} y={height - 6} textAnchor="middle" fontSize="11" fill="#8e909a">{labels[index]}</text>
          </g>
        );
      })}
    </svg>
  );
}

function monthTotals(inquiries, count, mode) {
  const now = new Date();
  const labels = [];
  const values = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    labels.push(MONTHS[date.getMonth()]);
    const month = date.getMonth();
    const year = date.getFullYear();
    const matches = inquiries.filter((item) => {
      const when = new Date(item.visitDate || item.createdAt);
      return when.getMonth() === month && when.getFullYear() === year && (mode === "count" || item.status === "accepted");
    });
    values.push(mode === "count" ? matches.length : matches.reduce((sum, item) => sum + Number(item.amount || 0), 0));
  }
  return { labels, values: values.map((value) => (mode === "amount" ? Math.round(value / 1000) : value)) };
}

function money(value) {
  return `${Number(value || 0).toLocaleString("en-KE")}/-`;
}

function prettyDate(value) {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function labelStatus(status) {
  if (status === "accepted") return "Accepted";
  if (status === "rejected") return "Rejected";
  return "Pending";
}

function NavIcon({ name }) {
  const common = { viewBox: "0 0 24 24", "aria-hidden": "true" };
  if (name === "dashboard") return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>;
  if (name === "orders") return <svg {...common}><path d="M4 7h16v12H4z" /><path d="M8 7V5h8v2" /></svg>;
  if (name === "inquiries") return <svg {...common}><path d="M4 6h16v12H4z" /><path d="m4 7 8 6 8-6" /></svg>;
  if (name === "menu") return <svg {...common}><path d="M4 7h16M4 12h16M4 17h10" /></svg>;
  if (name === "staff") return <svg {...common}><circle cx="9" cy="8" r="3" /><path d="M3 19c1-3 3-4 6-4s5 1 6 4" /><circle cx="17" cy="9" r="2" /><path d="M16 15c2 0 4 1 5 3" /></svg>;
  if (name === "transactions" || name === "revenue") return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 8v8M9.5 10.5c.5-1 4.5-1.5 4.5.8s-4 1-4 2.4 4 .8 4.5 0" /></svg>;
  if (name === "reports") return <svg {...common}><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v5h5" /></svg>;
  if (name === "settings") return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></svg>;
  if (name === "logout") return <svg {...common}><path d="M10 7V5H5v14h5v-2" /><path d="M10 12h9M16 8l4 4-4 4" /></svg>;
  if (name === "search") return <svg {...common}><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></svg>;
  if (name === "bell") return <svg {...common}><path d="M6 16V10a6 6 0 1 1 12 0v6l1 2H5z" /><path d="M10 18a2 2 0 0 0 4 0" /></svg>;
  if (name === "moon") return <svg {...common}><path d="M16 3a8 8 0 1 0 5 13 7 7 0 1 1-5-13z" /></svg>;
  if (name === "eye") return <svg {...common}><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z" /><circle cx="12" cy="12" r="2.5" /></svg>;
  return null;
}
