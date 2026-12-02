"use client";

import { useState } from "react";

const empty = { name: "", email: "", phone: "", message: "", agree: false };

export default function ContactForm() {
  const [fields, setFields] = useState(empty);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function update(event) {
    const { name, value, type, checked } = event.target;
    setFields((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!fields.name.trim() || !fields.email.trim() || !fields.message.trim()) {
      setError("Please add your name, email, and a message.");
      return;
    }
    if (!fields.agree) {
      setError("Please confirm we may use these details to reply.");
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
        phone: fields.phone.trim(),
        subject: "Website enquiry",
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
      <p className="form-success" role="status">
        Thank you, {fields.name.trim().split(" ")[0]}. The team confirms tables by
        phone, so please also call or WhatsApp 0792 268 666.
      </p>
    );
  }

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <div className="form-row">
        <label>
          Your Name*
          <input name="name" value={fields.name} onChange={update} autoComplete="name" />
        </label>
        <label>
          Your Email*
          <input
            name="email"
            type="email"
            value={fields.email}
            onChange={update}
            autoComplete="email"
          />
        </label>
        <label>
          Phone
          <input
            name="phone"
            value={fields.phone}
            onChange={update}
            autoComplete="tel"
          />
        </label>
      </div>
      <label>
        Your Message*
        <textarea name="message" rows={6} value={fields.message} onChange={update} />
      </label>
      <label className="agree">
        <input
          type="checkbox"
          name="agree"
          checked={fields.agree}
          onChange={update}
        />
        <span>By using this form you agree we may use these details only to reply about your table or enquiry.</span>
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <button type="submit">Send Message</button>
    </form>
  );
}
