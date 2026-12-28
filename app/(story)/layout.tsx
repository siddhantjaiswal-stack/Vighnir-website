import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import JsonLd from "@/components/JsonLd";
import { jsonLd, siteMetadata } from "@/lib/meta";
import { STORY } from "@/lib/story";

export const metadata: Metadata = siteMetadata;

/* As in the story's own page. No colorScheme: each story says in its styles how fields and scroll bars look. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: STORY.themeColor,
};

/**
 * The root layout of the home page alone: no globals.css, no site header and no site footer, the story brings its own.
 * The story's code marks <html> with classes before React has started; React leaves them as they are.
 */
export default function StoryLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <link rel="modulepreload" href={STORY.script} />
        {STORY.fonts.map((href) => (
          <link key={href} rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href={href} />
        ))}
        {STORY.light.map((href) => (
          <link key={href} rel="preload" as="fetch" crossOrigin="anonymous" href={href} />
        ))}
        <style dangerouslySetInnerHTML={{ __html: STORY.css }} />
      </head>
      <body suppressHydrationWarning>
        <JsonLd data={jsonLd} />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
