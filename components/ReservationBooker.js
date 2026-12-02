"use client";

import { useMemo, useState } from "react";
import { phones } from "@/lib/site";

const TIMES = buildTimes(12, 21);

function buildTimes(startHour, endHour) {
  const slots = [];
  for (let minutes = startHour * 60; minutes <= endHour * 60; minutes += 30) {
    const hour24 = Math.floor(minutes / 60);
    const minute = String(minutes % 60).padStart(2, "0");
    const suffix = hour24 >= 12 ? "PM" : "AM";
    const hour12 = hour24 % 12 || 12;
    slots.push(`${hour12}:${minute} ${suffix}`);
  }
  return slots;
}

function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function dateFromISO(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatWhen(iso, time) {
  const date = dateFromISO(iso);
  return `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}, at ${time.toLowerCase()}`;
}

function formatShort(iso) {
  const date = dateFromISO(iso);
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

function RestaurantTerms() {
  return (
    <div className="reserve-terms">
      <h2>Restaurant Terms &amp; Conditions</h2>
      <p>
        A table is held for 15 minutes after the booked time. Call or WhatsApp{" "}
        <a href={phones.whatsapp}>{phones.primary}</a> if you are running late or your party
        size changes. Weekend tables are confirmed by the restaurant.
      </p>
    </div>
  );
}

export default function ReservationBooker() {
  const [step, setStep] = useState("time");
  const [guests, setGuests] = useState("2");
  const [date, setDate] = useState(todayISO);
  const [time, setTime] = useState("");
  const [whyEmail, setWhyEmail] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState({
    first: "",
    last: "",
    email: "",
    phone: "",
    notes: "",
  });

  const party = useMemo(
    () => `${guests} ${guests === "1" ? "person" : "people"}`,
    [guests]
  );

  function chooseTime(slot) {
    setTime(slot);
    setError("");
  }

  function continueBooking() {
    if (!time) return;
    setStep("details");
  }

  function update(event) {
    const { name, value } = event.target;
    setFields((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!fields.first.trim() || !fields.last.trim() || !fields.phone.trim()) {
      setError("Please add your name and phone number.");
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
        kind: "reservation",
        customerName: `${fields.first.trim()} ${fields.last.trim()}`,
        email: fields.email.trim(),
        phone: fields.phone.trim(),
        guests: Number(guests),
        visitDate: date,
        visitTime: time,
        message: fields.notes.trim(),
        subject: "Reservation",
        paymentType: "Unpaid",
      }),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) {
      setError(result?.error || "The reservation could not be saved. Please call the restaurant.");
      return;
    }
    setStep("done");
  }

  return (
    <section className="reserve-card">
      {step === "time" ? (
        <>
          <header className="reserve-head">
            <h1>Aberdare Restaurant</h1>
            <p>Mount Kenya Road, Nyali, Mombasa</p>
          </header>
          <div className="reserve-filters">
            <label>
              Guests
              <select value={guests} onChange={(event) => setGuests(event.target.value)}>
                {Array.from({ length: 12 }, (_, index) => String(index + 1)).map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Date
              <span className="date-field">
                <span>{formatShort(date)}</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M3 10h18M8 3v4M16 3v4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                <input
                  type="date"
                  value={date}
                  min={todayISO()}
                  onChange={(event) => setDate(event.target.value)}
                  aria-label="Date"
                />
              </span>
            </label>
          </div>
          <h2>Select a time</h2>
          <div className="time-grid">
            {TIMES.map((slot) => (
              <button
                key={slot}
                type="button"
                className={slot === time ? "is-selected" : undefined}
                onClick={() => chooseTime(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
          <RestaurantTerms />
          <button type="button" className="reserve-submit" disabled={!time} onClick={continueBooking}>
            Continue
          </button>
        </>
      ) : null}

      {step === "details" ? (
        <form onSubmit={submit} noValidate>
          <header className="reserve-head">
            <button type="button" className="reserve-back" onClick={() => setStep("time")} aria-label="Back">
              ‹
            </button>
            <h1>Aberdare Restaurant</h1>
            <p>Mount Kenya Road, Nyali, Mombasa</p>
          </header>
          <div className="reserve-summary">
            <h2>Reservation details</h2>
            <p>{formatWhen(date, time)}</p>
            <p>{party}</p>
          </div>
          <div className="reserve-personal">
            <h2>Personal details</h2>
            <div className="reserve-split">
              <label>
                First name
                <input name="first" value={fields.first} onChange={update} autoComplete="given-name" />
              </label>
              <label>
                Last name
                <input name="last" value={fields.last} onChange={update} autoComplete="family-name" />
              </label>
            </div>
            <div className="reserve-label-row">
              <span>Email</span>
              <button type="button" className="why-link" onClick={() => setWhyEmail((open) => !open)}>
                Why do we need this info?
              </button>
            </div>
            {whyEmail ? (
              <p className="why-note">We use it only to reply about this table.</p>
            ) : null}
            <input
              name="email"
              type="email"
              value={fields.email}
              onChange={update}
              autoComplete="email"
              aria-label="Email"
            />
            <label>
              Phone
              <span className="phone-row">
                <span className="phone-code">
                  <span className="ke-flag" aria-hidden="true" />
                  +254
                </span>
                <input
                  name="phone"
                  value={fields.phone}
                  onChange={update}
                  autoComplete="tel-national"
                  inputMode="tel"
                  aria-label="Phone number"
                />
              </span>
            </label>
            <label>
              Special requests
              <textarea name="notes" rows={4} value={fields.notes} onChange={update} />
            </label>
          </div>
          <RestaurantTerms />
          {error ? <p className="reserve-error">{error}</p> : null}
          <button className="reserve-submit" type="submit">
            Confirm reservation
          </button>
        </form>
      ) : null}

      {step === "done" ? (
        <div className="reserve-done">
          <h1>Request received</h1>
          <p>
            {fields.first}, your table for {party} is requested for {formatWhen(date, time)}.
          </p>
          <p>
            The team confirms bookings by phone. WhatsApp{" "}
            <a href={phones.whatsapp}>{phones.primary}</a> so they can hold the table.
          </p>
          <button type="button" className="reserve-submit" onClick={() => setStep("time")}>
            Make another request
          </button>
        </div>
      ) : null}
    </section>
  );
}
