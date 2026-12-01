import Link from "next/link";
import { nav, phones } from "@/lib/site";

const socials = [
  {
    href: "https://www.facebook.com/106450694079831",
    label: "Facebook",
    icon: "facebook",
  },
  {
    href: phones.whatsapp,
    label: "WhatsApp",
    icon: "whatsapp",
  },
];

export default function Footer() {
  return (
    <footer className="socket">
      <ul className="socket-social">
        {socials.map((item) => (
          <li key={item.label}>
            <a href={item.href} target="_blank" rel="noreferrer">
              <SocialIcon name={item.icon} />
              {item.label}
            </a>
          </li>
        ))}
      </ul>
      <ul className="socket-pages">
        {nav.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>{item.label}</Link>
          </li>
        ))}
      </ul>
      <p>© Copyright {new Date().getFullYear()} — Aberdare Restaurant, Nyali</p>
    </footer>
  );
}

function SocialIcon({ name }) {
  if (name === "facebook") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14.5 8.5V6.8c0-.7.5-1 1.2-1H17V3h-2.2C12.2 3 11 4.4 11 6.6v1.9H9v2.7h2V21h3.5v-9.8h2.3l.4-2.7h-2.7z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19.1 4.9A9.8 9.8 0 0 0 12.1 2 9.9 9.9 0 0 0 2.2 12a9.8 9.8 0 0 0 1.3 5L2 22l5.1-1.3A10 10 0 0 0 12 22a9.9 9.9 0 0 0 10-9.9 9.8 9.8 0 0 0-2.9-7.2zM12 20.2a8.1 8.1 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.1 8.1 0 0 1 12 3.8a8.1 8.1 0 0 1 0 16.4zm4.5-6.1c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.7.9-.3.2-.5.1a6.6 6.6 0 0 1-2-1.2 7.3 7.3 0 0 1-1.3-1.6c-.1-.3 0-.4.1-.5l.4-.4.2-.3a.4.4 0 0 0 0-.4c0-.1-.5-1.3-.7-1.7s-.4-.4-.5-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4 5.2 5.2 0 0 0 2.1.7 2.5 2.5 0 0 0 1.7-.8 2 2 0 0 0 .5-1.5c0-.1 0-.3-.2-.4z" />
    </svg>
  );
}
