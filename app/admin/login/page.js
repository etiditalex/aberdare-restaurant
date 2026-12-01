"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { images, photo } from "@/lib/site";
import "../admin.css";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
      setError("Those details do not match an admin account.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <img src={photo(images.logo, 240)} alt="Aberdare Restaurant" />
        <h1>Aberdare desk</h1>
        <p>Sign in with the email and password from Supabase Auth.</p>
        <label>
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
        </label>
        {error ? <p className="login-error">{error}</p> : null}
        <button type="submit">Sign in</button>
      </form>
    </main>
  );
}
