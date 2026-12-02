import localFont from "next/font/local";

export const lato = localFont({
  src: [
    { path: "../fonts/lato-300.woff2", weight: "300", style: "normal" },
    { path: "../fonts/lato-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/lato-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-lato",
  display: "swap",
});

export const raleway = localFont({
  src: [
    { path: "../fonts/raleway-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/raleway-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/raleway-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-raleway",
  display: "swap",
});

export const display = localFont({
  src: [
    { path: "../fonts/cormorant-garamond-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/cormorant-garamond-600.woff2", weight: "600", style: "normal" },
    { path: "../fonts/cormorant-garamond-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
});
