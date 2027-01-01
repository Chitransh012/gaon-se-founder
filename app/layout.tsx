import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { clientMessages } from "@/lib/client-messages";
import "./globals.css";

// Self-hosted by next/font: no request to Google from the student's phone.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "600", "700"],
  // Not "swap": on slow internet the font came late, and the phone had to lay out the whole page a second time.
  // If it isn't here at once, this page keeps the phone's own Hindi font (on Android the same Noto Sans
  // Devanagari) and the next page uses ours from the cache.
  display: "optional",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    title: { default: t("title"), template: `%s · ${t("title")}` },
    description: t("description"),
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1120",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale(); // from the cookie (i18n/request.ts)
  const t = await getTranslations("common");
  const messages = clientMessages(await getMessages());
  return (
    <html lang={locale} className={`${inter.variable} ${devanagari.variable} antialiased`}>
      <body className="min-h-dvh bg-bg text-text">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-3"
        >
          {t("skipToContent")}
        </a>
        {/* Gives client components (e.g. the password field) the same messages. */}
        <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
