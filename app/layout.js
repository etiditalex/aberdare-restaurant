import SiteChrome from "@/components/SiteChrome";
import { lato, raleway } from "@/lib/fonts";
import "./globals.css";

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
