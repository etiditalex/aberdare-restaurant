import Link from "next/link";
import { Cormorant_Garamond } from "next/font/google";
import { images, photo } from "@/lib/site";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--about-display",
});

export const metadata = {
  title: "About Us | Aberdare Restaurant Nyali",
  description:
    "Aberdare Restaurant is a family grill on Mount Kenya Road in Nyali, with nyama choma, fresh juice, and a children's pool in the garden.",
};

export default function AboutPage() {
  const garden = images.gallery[1];

  return (
    <main className={`about-page ${display.variable}`}>
      <section
        className="about-hero"
        style={{ backgroundImage: `url(${photo(images.service, 2000)})` }}
      >
        <h1>About Us</h1>
      </section>

      <section className="about-split">
        <figure className="about-arch">
          <img
            src={photo(images.wide, 1200)}
            alt="Tables set under the trees in the Aberdare dining garden"
          />
        </figure>
        <div className="about-copy">
          <p className="about-kicker">About the restaurant</p>
          <h2>Background</h2>
          <p>
            Aberdare Restaurant is a family grill on Mount Kenya Road in Nyali,
            off Links Road and opposite Second Cup Hotel. The garden sits a short
            ride from the beach, with the children&apos;s pool in the middle of the
            dining space.
          </p>
          <p>
            The grill does the talking: mbuzi, beef, pork ribs, pilau, and fish,
            with fresh juices and a bar of beer, wine, and cocktails. Breakfast
            starts early. Takeaway and delivery run through the evening, and
            weekends are worth booking.
          </p>
          <p>
            It is the place for a birthday, a family gathering, or a quiet table
            after the beach. Come hungry. The portions are generous on purpose.
          </p>
        </div>
      </section>

      <section className="about-feature">
        <p className="about-kicker">A family table in Nyali</p>
        <h2>The garden and the grill</h2>
        <figure>
          <img src={photo(garden.src, 1600)} alt={garden.alt} />
        </figure>
        <Link href="/menu">View our menu</Link>
      </section>
    </main>
  );
}
