import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import JsonLd from "@/components/JsonLd";
import { jsonLd, siteMetadata } from "@/lib/meta";
import { story } from "@/lib/story";

type Props = { params: Promise<{ design: string }> };

export const metadata: Metadata = siteMetadata;

/* As in the design's own page. No colorScheme: each design says in its styles how fields and scroll bars look. */
export async function generateViewport({ params }: Props): Promise<Viewport> {
  const { themeColor } = story((await params).design);
  return { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor };
}

/**
 * The root layout of the home page alone: no globals.css, no site header and no site footer, each design brings its own.
 * A design's code marks <html> with classes before React has started; React leaves them as they are. data-design tells
 * lib/measure which one this is.
 */
export default async function StoryLayout({ children, params }: Readonly<Props & { children: React.ReactNode }>) {
  const { design } = await params;
  const { script, fonts, still, light, css } = story(design);
  return (
    <html lang="en-IN" data-design={design} suppressHydrationWarning>
      <head>
        {still.map(({ href, media }) => (
          <link key={href} rel="preload" as="image" fetchPriority="high" href={href} media={media} />
        ))}
        <link rel="modulepreload" href={script} />
        {fonts.map((href) => (
          <link key={href} rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href={href} />
        ))}
        {light.map((href) => (
          <link key={href} rel="preload" as="fetch" crossOrigin="anonymous" fetchPriority="low" href={href} />
        ))}
        <style dangerouslySetInnerHTML={{ __html: css }} />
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
