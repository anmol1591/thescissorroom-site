import type { Metadata } from "next";
import { Cormorant_Garamond, Ubuntu } from "next/font/google";
import { ContentProtection } from "@/components/ContentProtection";
import "./globals.css";

const ubuntu = Ubuntu({
  variable: "--font-ubuntu",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "The Scissor Room | Beauty salon in Zirakpur",
  description:
    "The Scissor Room is a beauty salon at Pooja Plazzio, Zirakpur. Haircuts, nails, and salon care. Open daily 9 AM–10 PM.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body
        className={`${ubuntu.variable} ${cormorant.variable} antialiased`}
        suppressHydrationWarning
      >
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{var stored=localStorage.getItem("scissor-theme");document.documentElement.setAttribute("data-theme",stored==="light"?"light":"dark");}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();',
          }}
        />
        {children}
        <ContentProtection />
      </body>
    </html>
  );
}
