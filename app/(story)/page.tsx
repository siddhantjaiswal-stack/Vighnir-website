import type { Metadata } from "next";
import { siteMetadata } from "@/lib/meta";
import { STORY } from "@/lib/story";

const { title, description } = STORY;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { ...siteMetadata.openGraph, title, description },
  twitter: { ...siteMetadata.twitter, title, description },
};

export const dynamic = "force-static";

/**
 * The home page is a story: story/README.md. Its words come from the server as they stand in story/<id>/index.html;
 * its code, pictures and sounds are files of their own (public/story/a). React has nothing to do inside.
 */
export default function Home() {
  return <div style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: STORY.html }} />;
}
