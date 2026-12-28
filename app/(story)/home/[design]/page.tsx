import { DESIGNS, story } from "@/lib/story";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => DESIGNS.map((design) => ({ design }));

/**
 * One design of the home page (story/README.md). Visitors see it at "/", never at this address: middleware.ts. Its words
 * come from the server as they stand in story/<design>/index.html; its code, pictures and sounds are files of their own
 * (public/story/a). React has nothing to do inside. Title, description and canonical are the site's (lib/meta.ts), the
 * same for every design.
 */
export default async function Home({ params }: { params: Promise<{ design: string }> }) {
  const { html } = story((await params).design);
  return <div style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
