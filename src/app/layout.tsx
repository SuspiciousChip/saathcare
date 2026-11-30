import type { Metadata } from "next";
import { DM_Mono, Urbanist } from "next/font/google";
import "./globals.css";

const urbanist = Urbanist({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const dmMono = DM_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "SaathCare: Family care coordination",
  description:
    "Turn family check-ins into urgent signals, assigned care tasks, and completed follow-up.",
  openGraph: {
    title: "SaathCare: Family care coordination",
    description: "Turn family check-ins into urgent signals, assigned care tasks, and completed follow-up.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${urbanist.variable} ${dmMono.variable} h-full antialiased`}
    >
      <body>
        {children}
      </body>
    </html>
  );
}
