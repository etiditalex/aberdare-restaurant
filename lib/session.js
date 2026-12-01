import { cookies } from "next/headers";
import { readSession } from "@/lib/store";
import { getAuthUser, refreshAuthSession, supabaseAuthOn } from "@/lib/supabase-auth";

export function sessionCookie(name, token) {
  return {
    name,
    value: token,
    options: {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 14,
    },
  };
}

function applySession(jar, session) {
  const access = sessionCookie("aberdare_admin", session.accessToken);
  const refresh = sessionCookie("aberdare_refresh", session.refreshToken);
  jar.set(access.name, access.value, access.options);
  jar.set(refresh.name, refresh.value, refresh.options);
}

const knownAdmins = new Map();

export async function currentAdmin() {
  const jar = await cookies();
  const token = jar.get("aberdare_admin")?.value;
  if (supabaseAuthOn()) {
    if (!token || token.split(".").length !== 3) return null;
    const known = knownAdmins.get(token);
    if (known && known.until > Date.now()) return known.user;
    const user = await getAuthUser(token);
    if (user) {
      knownAdmins.set(token, { user, until: Date.now() + 120000 });
      return user;
    }
    const next = await refreshAuthSession(jar.get("aberdare_refresh")?.value);
    if (!next) return null;
    applySession(jar, next);
    knownAdmins.set(next.accessToken, {
      user: { id: next.id, name: next.name, email: next.email },
      until: Date.now() + 120000,
    });
    return { id: next.id, name: next.name, email: next.email };
  }
  return readSession(token);
}
