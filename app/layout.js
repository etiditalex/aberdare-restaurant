import { Lato, Raleway } from "next/font/google";
import SiteChrome from "@/components/SiteChrome";
import "./globals.css";

const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-lato",
});

const raleway = Raleway({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-raleway",
});

export const metadata = {
  title: "Aberdare Restaurant Nyali",
  description:
    "Aberdare Restaurant in Nyali, Mombasa. Nyama choma, fresh juices, a children's pool, and a family table on Mount Kenya Road.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${lato.variable} ${raleway.variable}`}>
      <body>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
