import { Playfair_Display, Mulish, Source_Code_Pro } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const mulish = Mulish({
  variable: "--font-mulish",
  subsets: ["latin"],
});

const sourceCode = Source_Code_Pro({
  variable: "--font-source-code",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata = {
  title: "KrishiHaat — Farm-to-Home Harvest Pre-Order Platform",
  description:
    "Pre-order this season's harvest directly from verified Bangladeshi farmer groups.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${mulish.variable} ${sourceCode.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
