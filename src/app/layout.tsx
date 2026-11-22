import type { Metadata } from "next";
import { Dela_Gothic_One, Figtree } from "next/font/google";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["500", "700", "800"],
});

const delaGothic = Dela_Gothic_One({
  variable: "--font-dela",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Han Dog",
  description: "Pedí y retirá los mejores hot dogs",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${figtree.variable} ${delaGothic.variable}`}
    >
      <body className="overflow-x-clip">{children}</body>
    </html>
  );
}
