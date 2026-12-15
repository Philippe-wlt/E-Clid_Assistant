// Test de fumée (NR-06) des pages HTML autonomes.
// Référentiel : docs/12-tests-non-regression.md du dépôt E-Clid/e-clid.
//
// Pour chaque fichier .html à la racine du dépôt :
// - la page s'ouvre dans un vrai navigateur (Chromium) ;
// - elle a un titre et du contenu visible ;
// - aucune erreur JavaScript n'est levée pendant le chargement.
//
// Lancement : npx --yes playwright@1.52.0 install --with-deps chromium
//             node tests/smoke.mjs [dossier] [--exclude page.html ...]
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

// Domaines tiers dont l'indisponibilité ne doit pas faire échouer le test
// (polices, analytics). Les erreurs de leurs scripts sont ignorées.
const IGNORED_ERROR_SOURCES = [/fonts\.googleapis\.com/, /googletagmanager/];

const args = process.argv.slice(2);
const excludeAt = args.indexOf("--exclude");
const excluded = excludeAt >= 0 ? args.slice(excludeAt + 1) : [];
const root = (excludeAt === 0 ? undefined : args[0]) ?? ".";
const pages = readdirSync(root).filter(
  (f) => f.endsWith(".html") && !excluded.includes(f)
);
for (const f of excluded) console.log(`- ${f} : exclu du test`);
if (pages.length === 0) {
  console.error("Aucune page HTML trouvée.");
  process.exit(1);
}

const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM_PATH || undefined,
});
let failures = 0;

for (const file of pages) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (err) => {
    const text = `${err.message}\n${err.stack ?? ""}`;
    if (!IGNORED_ERROR_SOURCES.some((re) => re.test(text))) errors.push(err.message);
  });

  const problems = [];
  try {
    await page.goto(pathToFileURL(resolve(root, file)).href, {
      waitUntil: "load",
      timeout: 30_000,
    });
    await page.waitForTimeout(1_000); // laisse les scripts d'initialisation s'exécuter
    const title = (await page.title()).trim();
    const text = (await page.locator("body").innerText()).trim();
    if (!title) problems.push("titre de page vide");
    if (text.length < 20) problems.push("aucun contenu visible");
  } catch (err) {
    problems.push(`chargement impossible : ${err.message}`);
  }
  problems.push(...errors.map((e) => `erreur JavaScript : ${e}`));

  if (problems.length) {
    failures++;
    console.log(`✗ ${file}`);
    for (const p of problems) console.log(`    - ${p}`);
    console.log(`::error file=${file}::${problems.join(" | ")}`);
  } else {
    console.log(`✓ ${file}`);
  }
  await page.close();
}

await browser.close();
console.log(`\n${pages.length - failures}/${pages.length} page(s) conforme(s)`);
process.exit(failures ? 1 : 0);
