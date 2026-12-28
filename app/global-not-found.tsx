import RootLayout from "./(site)/layout";
import NotFound from "./(site)/not-found";

export { metadata, viewport } from "./(site)/layout";

/**
 * The answer to every address that is no page: the site's own 404 in the site's own frame, in the HTML, with status 404.
 * With two root layouts Next cannot know in which one an unknown address belongs; this file is complete in itself
 * (next.config.ts: experimental.globalNotFound).
 */
export default function GlobalNotFound() {
  return (
    <RootLayout>
      <NotFound />
    </RootLayout>
  );
}
