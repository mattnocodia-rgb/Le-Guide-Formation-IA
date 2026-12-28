export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <title>La page n'a pas pu se charger — Le Guide Formation IA</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 17px/1.5 system-ui, -apple-system, sans-serif; background: #fff; color: #16202b; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; padding: 2rem; }
      h1 { font-size: 2rem; line-height: 1.05; margin: 0 0 0.75rem; }
      p { color: #4a5763; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 2px solid transparent; }
      .primary { background: #16202b; color: #fff; }
      .secondary { background: #fff; color: #16202b; border-color: #16202b; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>La page n'a pas pu se charger.</h1>
      <p>Un problème est survenu de notre côté. Réessayez, ou revenez à l'accueil.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Réessayer</button>
        <a class="secondary" href="/">Accueil</a>
      </div>
    </div>
  </body>
</html>`;
}

/** Shown with a 503 when the articles can't be read for the moment (see content-unavailable.ts). */
export function renderUnavailablePage(): string {
  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <title>Page momentanément indisponible — Le Guide Formation IA</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 17px/1.5 system-ui, -apple-system, sans-serif; background: #fff; color: #16202b; display: grid; place-items: center; min-height: 100vh; margin: 0; }
      main { max-width: 30rem; padding: 2rem; }
      button { font: inherit; padding: 0.5rem 1rem; margin-right: 1rem; cursor: pointer; background: #16202b; color: #fff; border: 0; border-radius: 0.375rem; }
      a { color: #0b4ea2; }
    </style>
  </head>
  <body>
    <main>
      <h1>Cette page revient dans un instant.</h1>
      <p>Elle existe toujours, mais son contenu n'a pas pu être chargé. Réessayez dans une trentaine de secondes.</p>
      <button onclick="location.reload()">Réessayer</button>
      <a href="/">Accueil</a>
    </main>
  </body>
</html>`;
}
