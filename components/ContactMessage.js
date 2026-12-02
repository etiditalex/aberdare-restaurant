"use client";

import { useState } from "react";
import { phones } from "@/lib/site";

const empty = { name: "", email: "", subject: "", message: "" };

export default function ContactMessage() {
  const [fields, setFields] = useState(empty);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function update(event) {
    const { name, value } = event.target;
    setFields((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!fields.name.trim()) {
      setError("Please add your name.");
      return;
    }
    if (fields.email && !fields.email.includes("@")) {
      setError("Please check the email address.");
      return;
    }
    setError("");
    const response = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "contact",
        customerName: fields.name.trim(),
        email: fields.email.trim(),
        subject: fields.subject.trim(),
        message: fields.message.trim(),
      }),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) {
      setError(result?.error || "The message could not be saved. Please call the restaurant.");
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <p className="contact-note" role="status">
        Thank you, {fields.name.trim().split(" ")[0]}. Please call or WhatsApp{" "}
        <a href={phones.whatsapp}>{phones.primary}</a> so the team can reply.
      </p>
    );
  }

  return (
    <form className="contact-note-form" onSubmit={submit} noValidate>
      <label>
        Your name
        <input name="name" value={fields.name} onChange={update} autoComplete="name" />
      </label>
      <label>
        Your email
        <input
          name="email"
          type="email"
          value={fields.email}
          onChange={update}
          autoComplete="email"
        />
      </label>
      <label className="is-wide">
        Subject
        <input name="subject" value={fields.subject} onChange={update} />
      </label>
      <label className="is-wide">
        Your message (optional)
        <textarea name="message" rows={4} value={fields.message} onChange={update} />
      </label>
      {error ? <p className="contact-form-error is-wide">{error}</p> : null}
      <button type="submit">Submit</button>
    </form>
  );
}
