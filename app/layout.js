import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap"
});

const sans = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
  display: "swap"
});

export const metadata = {
  metadataBase: new URL("https://attractacouture.com"),
  title: {
    default: "Attracta Couture — Abuja Fashion House",
    template: "%s — Attracta Couture"
  },
  description:
    "Attracta Couture is an Abuja-based fashion house for bespoke clothing, custom tailoring, ready-to-wear collections and garment production. Thoughtfully made, beautifully finished.",
  keywords: [
    "Attracta Couture",
    "Abuja fashion house",
    "bespoke clothing Abuja",
    "custom tailoring Abuja",
    "ready-to-wear fashion",
    "Nigerian fashion",
    "bridal clothing",
    "garment production"
  ],
  openGraph: {
    title: "Attracta Couture — Abuja Fashion House",
    description:
      "Bespoke clothing, custom tailoring and ready-to-wear collections, made with care in Abuja.",
    type: "website",
    locale: "en_NG",
    siteName: "Attracta Couture",
    images: [
      {
        url: "https://images.pexels.com/photos/14622793/pexels-photo-14622793.jpeg?auto=compress&cs=tinysrgb&w=1200",
        width: 1200,
        height: 1500,
        alt: "Attracta Couture SS26 fashion campaign"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Attracta Couture — Abuja Fashion House",
    description:
      "Bespoke clothing, custom tailoring and ready-to-wear collections, made with care in Abuja."
  },
  robots: { index: true, follow: true }
};

export const viewport = {
  themeColor: "#d71920",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
