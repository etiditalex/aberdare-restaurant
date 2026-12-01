import Link from "next/link";
import { Cormorant_Garamond } from "next/font/google";
import { photo } from "@/lib/site";
import { getMenuSections } from "@/lib/store";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata = {
  title: "Our Menu | Aberdare Restaurant Nyali",
  description:
    "Nyama choma, mbuzi, fish, pilau, and fresh juices at Aberdare Restaurant in Nyali.",
};

export const dynamic = "force-dynamic";

const feast =
  "v1796106517/107053663_575070349824184_1194657222805835940_n_j9y4fl.jpg";

export default async function MenuPage() {
  const menuSections = await getMenuSections();
  return (
    <main className={`menu-page ${display.className}`}>
      <section
        className="menu-hero"
        style={{ backgroundImage: `url(${photo(feast, 2000)})` }}
      >
        <h1>Our Menu</h1>
        <p className="menu-note">
          Nyama choma, fish, pilau, and fresh juice. Portions are generous.
          Ask what came off the grill today.
        </p>
      </section>

      <section className="menu-body">
        {menuSections.map((section) => (
          <div key={section.title} className="menu-block">
            <h2 className={`menu-section ${section.tone}`}>{section.title}</h2>
            <div className="menu-sheet">
              <ul>
                {section.items.map((item) => (
                  <li key={item.name} className="menu-item">
                    <div className="menu-item-head">
                      <h3>
                        {item.name}
                        {item.diet ? <span className="diet">{item.diet}</span> : null}
                      </h3>
                      <span className="menu-dots" aria-hidden="true" />
                      <span className="menu-price">{item.price}</span>
                    </div>
                    <p>{item.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}

        <p className="menu-close">
          Dine in, takeaway, and delivery. Monday to Friday 6:30am–10:00pm,
          Saturday from 7:00am, Sunday from 7:30am.
        </p>
        <Link className="menu-book" href="/reservations">
          Book a table
        </Link>
      </section>
    </main>
  );
}
