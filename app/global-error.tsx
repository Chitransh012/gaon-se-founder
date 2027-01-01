"use client";

// Only when the root layout itself fails: no translations and no components here, so both languages are written out.
import "./globals.css";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="hi">
      <body className="flex min-h-dvh items-center justify-center bg-bg p-4 text-text">
        <title>Gaon Se Founder</title>
        <main className="flex max-w-md flex-col items-center gap-4 text-center">
          <h1 className="text-2xl font-bold">यह पेज नहीं खुल पाया</h1>
          <p className="text-text-muted">अपना इंटरनेट देखो और फिर से कोशिश करो।</p>
          <p lang="en" className="text-text-muted">This page couldn&apos;t open. Check your internet and try again.</p>
          <button type="button" onClick={() => retry()} className="min-h-14 cursor-pointer rounded-control bg-gradient-cta px-6 text-lg font-semibold text-ink">फिर से कोशिश करो · <span lang="en">Try again</span></button>
        </main>
      </body>
    </html>
  );
}
