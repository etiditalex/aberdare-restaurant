const CLOUD = "https://res.cloudinary.com/dyfnobo9r/image/upload";

export function photo(path, width = 1600) {
  return `${CLOUD}/f_auto,q_auto,w_${width}/${path}`;
}

export const images = {
  logo: "v1796106817/911551861_1670125891655992_2403999881852660492_n_m6qcbo.jpg",
  hero: "v1796106519/486111652_1863984331062123_6450284729616113760_n_eds3la.jpg",
  wide: "v1796106519/160512963_729499211047963_3396380506304534857_n_p6owhn.jpg",
  choma: "v1796106517/679157819_1322659616511527_5347743672801870018_n_y9ffxi.jpg",
  pool: "v1796106518/487467141_1151341126867807_4871925853965316941_n_nu2b3m.jpg",
  service: "v1796106519/486540127_1863984344395455_7197786797168494730_n_xwy39c.jpg",
  gallery: [
    {
      src: "v1796106520/57104184_315771322420756_4976330803442089984_n_drelii.jpg",
      alt: "Roast meat with spiced fries, kachumbari and herbs",
    },
    {
      src: "v1796106520/56734869_315771302420758_6133323477484044288_n_buztrs.jpg",
      alt: "Fried fish, greens and fresh juices beside the pool",
    },
    {
      src: "v1796106520/56615111_315771342420754_1121240988312928256_n_efxujg.jpg",
      alt: "Grilled ribs with sweet potato and fresh salad",
    },
    {
      src: "v1796106518/487465801_1151340846867835_1213668806946359814_n_kcaq36.jpg",
      alt: "Pan-fried fish with sukuma wiki, lime and tomato",
    },
    {
      src: "v1796106519/56857605_315771269087428_3319272557391118336_n_lzlddc.jpg",
      alt: "Layered red-and-yellow juice and a glass of mango juice",
    },
  ],
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/menu", label: "Our Menu" },
  { href: "/reservations", label: "Reservations" },
  { href: "/contact", label: "Contact Us" },
];

export const phones = {
  primary: "+254 792 268 666",
  primaryTel: "+254792268666",
  secondary: "+254 732 521 991",
  secondaryTel: "+254732521991",
  whatsapp: "https://wa.me/254792268666",
};
