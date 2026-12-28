import { notFound } from "next/navigation";

/**
 * Every address that is no page: 404 with the site's own page (../not-found.tsx). With two root layouts Next no longer
 * knows by itself in which one an unknown address belongs. Each address is rendered once and then kept.
 */
export const dynamic = "force-static";
export const generateStaticParams = () => [];

export default function Missing(): never {
  notFound();
}
