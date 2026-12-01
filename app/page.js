import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { images, phones, photo } from "@/lib/site";

export default function HomePage() {
  return (
    <main>
      <section
        className="hero"
        style={{ backgroundImage: `url(${photo(images.hero, 2000)})` }}
        aria-label="Guests and the Aberdare team beside the pool"
      />

      <section className="intro">
        <div className="intro-copy">
          <h1>Aberdare Restaurant</h1>
          <p>
            On Mount Kenya Road in Nyali, Aberdare is the table for a long lunch,
            a family dinner, or nyama choma when you want the meat tender and the
            plate full. The garden sits a short ride from the beach, with the
            children&apos;s pool in the middle of the dining space.
          </p>
          <p>
            The grill does the talking: mbuzi, beef, pork ribs, pilau, and fish,
            with fresh juices and a bar of beer, wine, and cocktails. Breakfast
            starts early, takeaway and delivery run through the evening, and
            weekends are worth booking.
          </p>
          <p>
            It is also the place for a birthday, a family gathering, or a quiet
            table after the beach. Come hungry. The portions are generous on
            purpose.
          </p>
          <Link className="navy-button" href="/menu">
            View Our Menu
          </Link>
        </div>
      </section>

      <section className="gallery" aria-label="Dishes from the kitchen">
        {images.gallery.map((item) => (
          <figure key={item.src}>
            <img src={photo(item.src, 800)} alt={item.alt} />
          </figure>
        ))}
      </section>

      <section className="wide-photo" aria-hidden="true">
        <img
          src={photo(images.wide, 2000)}
          alt=""
        />
      </section>

      <section className="features">
        <h2>The Best in Nyali</h2>
        <div className="feature-grid">
          <article>
            <img src={photo(images.choma, 1200)} alt="Grilled mbuzi with kachumbari, citrus and chilli sauce" />
            <div className="feature-copy">
              <p className="eyebrow">Chef&apos;s special of the month</p>
              <h3>Nyama Choma</h3>
              <p>
                Guests keep coming back for the roast. Mbuzi, beef, and pork leave
                the grill soft, with kachumbari, fries, and a portion that is
                meant to be shared. Ask what came off the fire today.
              </p>
            </div>
          </article>
          <article>
            <img src={photo(images.pool, 1200)} alt="A server with fresh juices beside the children's pool" />
            <div className="feature-copy">
              <p className="eyebrow">From the garden</p>
              <h3>Poolside and fresh juice</h3>
              <p>
                The pool is part of the dining room, so families eat while the
                children swim. Mango, passion, and layered fresh blends come by
                the glass, and the shade stays through the afternoon.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="contact-band" id="contact">
        <div className="contact-copy" id="reserve">
          <h2>Contact Us</h2>
          <p>
            For a table, a takeaway order, or a family gathering, send a message
            or call{" "}
            <a href={`tel:${phones.primaryTel}`}>{phones.primary}</a>. You can
            also reach the restaurant on{" "}
            <a href={`tel:${phones.secondaryTel}`}>{phones.secondary}</a>.
          </p>
          <ContactForm />
        </div>
        <aside className="location">
          <h2>Location</h2>
          <p>
            Aberdare Restaurant is on Mount Kenya Road in Nyali, off Links Road
            and opposite Second Cup Hotel.
          </p>
          <p className="place-name">Aberdare Restaurant</p>
          <p>
            Mount Kenya Road, off Links Road
            <br />
            Nyali, Mombasa, Kenya
          </p>
          <p>
            Reservations:{" "}
            <a href={`tel:${phones.primaryTel}`}>{phones.primary}</a>
            <br />
            Also: <a href={`tel:${phones.secondaryTel}`}>{phones.secondary}</a>
          </p>
          <p>
            Monday to Friday, 6:30am – 10:00pm
            <br />
            Saturday, 7:00am – 10:00pm
            <br />
            Sunday, 7:30am – 10:00pm
          </p>
          <div className="map-frame">
            <iframe
              title="Map of Aberdare Restaurant Nyali"
              src="https://maps.google.com/maps?q=Aberdare%20Restaurant%20Nyali%20Mount%20Kenya%20Road%20Mombasa&z=16&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </aside>
      </section>
    </main>
  );
}
