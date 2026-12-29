import { createFileRoute, redirect } from "@tanstack/react-router";

import { OPTIMATT_URL } from "@/lib/permanent-redirect";

// Service moved to optimatt.fr. The server already answers with a 301 (permanent-redirect.ts);
// this covers a click inside the site, which never reaches the server.
export const Route = createFileRoute("/automatisation")({
  beforeLoad: () => {
    throw redirect({ href: `${OPTIMATT_URL}/automatisation`, statusCode: 301 });
  },
});
