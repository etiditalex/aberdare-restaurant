export function supabaseProject() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/i, "") || "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim().replace(/^["']|["']$/g, "") || "";
  if (!url || !key) return null;
  return { url, key };
}

export function supabaseAuthOn() {
  return Boolean(supabaseProject());
}

export function serviceHeaders(userToken) {
  const cfg = supabaseProject();
  const headers = {
    apikey: cfg?.key || "",
    "Content-Type": "application/json",
  };
  if (userToken) headers.Authorization = `Bearer ${userToken}`;
  else if (cfg?.key.startsWith("eyJ")) headers.Authorization = `Bearer ${cfg.key}`;
  return headers;
}

function profile(user) {
  const email = user?.email || "";
  const name = user?.user_metadata?.name || email.split("@")[0] || "Admin";
  return { id: user?.id || "", name, email };
}

async function authFetch(pathname, options = {}) {
  const cfg = supabaseProject();
  if (!cfg) throw new Error("Supabase Auth is not configured.");
  const response = await fetch(`${cfg.url}${pathname}`, {
    method: options.method || "GET",
    headers: serviceHeaders(options.token),
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text.slice(0, 180) };
  }
  if (!response.ok) {
    const message = data?.msg || data?.error_description || data?.message || data?.error || "Supabase Auth rejected the request.";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function signInWithPassword(email, password) {
  try {
    const data = await authFetch("/auth/v1/token?grant_type=password", {
      method: "POST",
      body: { email: String(email || "").trim().toLowerCase(), password },
    });
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      ...profile(data.user),
    };
  } catch {
    return null;
  }
}

export async function getAuthUser(accessToken) {
  if (!accessToken) return null;
  try {
    const user = await authFetch("/auth/v1/user", { token: accessToken });
    return profile(user);
  } catch {
    return null;
  }
}

export async function refreshAuthSession(refreshToken) {
  if (!refreshToken) return null;
  try {
    const data = await authFetch("/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      body: { refresh_token: refreshToken },
    });
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      ...profile(data.user),
    };
  } catch {
    return null;
  }
}

export async function signOutAuth(accessToken) {
  if (!accessToken) return;
  try {
    await authFetch("/auth/v1/logout", { method: "POST", token: accessToken });
  } catch {
    // The cookies are cleared either way.
  }
}

export async function listAuthUsers() {
  const data = await authFetch("/auth/v1/admin/users?page=1&per_page=200");
  return (data?.users || []).map((user) => ({
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || "",
    createdAt: user.created_at,
  }));
}

export async function createAuthUser({ email, password, name }) {
  const user = await authFetch("/auth/v1/admin/users", {
    method: "POST",
    body: {
      email,
      password,
      email_confirm: true,
      user_metadata: { name: name || email.split("@")[0] },
    },
  });
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || "",
    createdAt: user.created_at,
  };
}
