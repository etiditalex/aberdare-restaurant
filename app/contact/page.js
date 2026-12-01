import Link from "next/link";
import { Cormorant_Garamond } from "next/font/google";
import ContactMessage from "@/components/ContactMessage";
import { images, phones, photo } from "@/lib/site";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--contact-display",
});

export const metadata = {
  title: "Contact Us | Aberdare Restaurant Nyali",
  description:
    "Find Aberdare Restaurant on Mount Kenya Road, Nyali, Mombasa. Call, WhatsApp, or send a message.",
};

const maps =
  "https://www.google.com/maps/search/?api=1&query=Aberdare%20Restaurant%20Nyali%20Mount%20Kenya%20Road%20Mombasa";

export default function ContactPage() {
  return (
    <main className={`contact-page ${display.variable}`}>
      <section
        className="contact-hero"
        style={{ backgroundImage: `url(${photo(images.pool, 2000)})` }}
      >
        <h1>Contact Us</h1>
      </section>

      <section className="contact-split">
        <div>
          <p className="contact-kicker">Our location</p>
          <h2>Where to Find Us</h2>
          <p>
            Aberdare Restaurant is on Mount Kenya Road in Nyali, off Links Road
            and opposite Second Cup Hotel.
          </p>
          <p>
            The dining garden and the children&apos;s pool are on the same grounds.
          </p>
          <ul className="contact-facts">
            <li>
              <PinIcon />
              <span>Mount Kenya Road, off Links Road, Nyali, Mombasa</span>
            </li>
            <li>
              <PhoneIcon />
              <a href={`tel:${phones.primaryTel}`}>{phones.primary}</a>
            </li>
            <li>
              <PhoneIcon />
              <a href={`tel:${phones.secondaryTel}`}>{phones.secondary}</a>
            </li>
            <li>
              <ChatIcon />
              <span>
                WhatsApp <a href={phones.whatsapp}>{phones.primary}</a>
              </span>
            </li>
          </ul>
          <a className="contact-map-btn" href={maps} target="_blank" rel="noreferrer">
            View in Google Maps
          </a>
        </div>
        <figure className="contact-arch">
          <img
            src={photo(images.wide, 1200)}
            alt="The dining garden at Aberdare Restaurant Nyali"
          />
        </figure>
      </section>

      <section className="contact-split contact-touch">
        <div>
          <p className="contact-kicker">Get in touch</p>
          <h2>Contact Us</h2>
          <p>
            Call <a href={`tel:${phones.primaryTel}`}>{phones.primary}</a> or{" "}
            <a href={`tel:${phones.secondaryTel}`}>{phones.secondary}</a>.
          </p>
          <p>
            WhatsApp <a href={phones.whatsapp}>{phones.primary}</a> to hold a table.
          </p>
          <p className="contact-hours">
            <strong>Opening hours:</strong>
            <br />
            Monday – Friday: 6:30am – 10:00pm
          </p>
          <p>Saturday: 7:00am – 10:00pm</p>
          <p>Sunday: 7:30am – 10:00pm</p>
          <Link href="/reservations" className="contact-reserve">
            Online reservation
          </Link>
        </div>
        <ContactMessage />
      </section>
    </main>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M6.6 3.8c.4-.8 1.3-1.1 2-.7l1.6.9c.6.3.9 1 .7 1.6L10 8.2c-.1.5.1 1.1.6 1.4l1.6 1a12 12 0 0 0 5.2 2.1c.5.1 1-.1 1.3-.5l1.4-1.6c.4-.5 1.1-.6 1.7-.4l2.2.8c.8.3 1.2 1.2.9 2A16 16 0 0 1 4.2 6.4c-.3-.8.1-1.7.8-2.1l1.6-.5z"
      />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
      />
    </svg>
  );
}
