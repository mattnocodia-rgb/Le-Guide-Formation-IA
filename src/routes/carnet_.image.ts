import { createFileRoute } from "@tanstack/react-router";

/**
 * /carnet/image?r=rec…&v=att… : the picture of a logbook entry (Airtable field "Image"). `v` is the
 * attachment id: it changes with the picture, so browsers can keep each one for a long time.
 */
export const Route = createFileRoute("/carnet_/image")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const recordId = new URL(request.url).searchParams.get("r") ?? "";
        const { getCarnetImage } = await import("@/lib/airtable.server");
        const file = await getCarnetImage(recordId);
        // No SVG: it can carry scripts, and it would run on the site's own address.
        if (!file || file.type.includes("svg")) {
          return new Response("Image introuvable", { status: 404 });
        }
        const upstream = await fetch(file.url);
        if (!upstream.ok || !upstream.body) {
          return new Response("Image indisponible", { status: 502 });
        }
        return new Response(upstream.body, {
          headers: {
            "content-type": file.type,
            "cache-control": "public, max-age=2592000",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
