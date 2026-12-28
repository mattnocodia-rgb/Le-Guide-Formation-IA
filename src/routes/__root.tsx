import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { getLayoutData } from "../lib/content.functions";
import { PageFrame } from "../components/site/SiteChrome";
import { SITE_DESCRIPTION, SITE_NAME, SITE_PROMISE } from "../lib/site";

function NotFoundComponent() {
  // The server already sends the 404 head; keep it once the page is live in the browser.
  useEffect(() => {
    document.title = `Page introuvable — ${SITE_NAME}`;
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content = "noindex";
  });
  return (
    <PageFrame>
      <div className="container-wide flex min-h-[60vh] flex-col items-start justify-center gap-6 py-20">
        <h1 className="m-0 max-w-[16ch] text-[clamp(42px,5.4vw,76px)] leading-none">
          Cette page n'existe pas (ou plus).
        </h1>
        <p className="m-0 max-w-lg text-lg text-ink-soft">
          L'article a peut-être changé d'adresse. Le plus simple : repartir de l'accueil.
        </p>
        <Link to="/" className="btn-ink">
          Retour à l'accueil
        </Link>
      </div>
    </PageFrame>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className="container-wide flex min-h-[70vh] flex-col items-start justify-center gap-6 py-20">
      <h1 className="m-0 text-[clamp(36px,4.6vw,60px)]">La page n'a pas pu se charger.</h1>
      <p className="m-0 max-w-lg text-lg text-ink-soft">
        Un souci de notre côté. Vous pouvez réessayer, ou revenir à l'accueil.
      </p>
      <div className="flex flex-wrap gap-4">
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="btn-ink cursor-pointer border-0"
        >
          Réessayer
        </button>
        <a href="/" className="btn-outline">
          Accueil
        </a>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: () => getLayoutData(),
  staleTime: 5 * 60 * 1000,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: `${SITE_NAME} — ${SITE_PROMISE}` },
      { name: "description", content: SITE_DESCRIPTION },
      { name: "theme-color", content: "#ffffff" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "fr_FR" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "preload",
        href: "/fonts/overpass-v1.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "alternate", type: "text/plain", href: "/llms.txt", title: "llms.txt" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
