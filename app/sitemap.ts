import type { MetadataRoute } from "next";
import { rechtsnavigation, seite } from "@/lib/site-config";
import { ortsPfad, ortsseiten } from "@/lib/content/orte";
import { PAARE, UI } from "@/lib/sprache";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

/**
 * Wann sich eine Seite zuletzt inhaltlich geaendert hat - aus Git, nicht
 * vom Bautag.
 *
 * Vorher stand ueberall `new Date()`: Jede Seite trug bei jedem Build ein
 * neues Datum, auch wenn sich an ihr nichts getan hatte. Google erkennt
 * das und ignoriert lastmod dann ganz. Jetzt zaehlt nur die letzte
 * Aenderung an den Dateien, aus denen die Seite tatsaechlich besteht.
 *
 * Gebaut wird VOR dem Commit (out/ wird mitcommittet, siehe README). Was
 * gerade geaendert, aber noch nicht committet ist, bekaeme sonst das Datum
 * des vorigen Commits - deshalb gilt fuer solche Dateien "jetzt".
 */
function geaendert(dateien: string[]): Date | undefined {
  const vorhanden = dateien.filter((d) => existsSync(d));
  if (vorhanden.length === 0) return undefined;
  try {
    const offen = execFileSync(
      "git",
      ["status", "--porcelain", "--", ...vorhanden],
      { encoding: "utf8" },
    ).trim();
    if (offen) return new Date();
    const iso = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", ...vorhanden],
      { encoding: "utf8" },
    ).trim();
    return iso ? new Date(iso) : undefined;
  } catch {
    // Kein Git (z. B. Bau aus einem Archiv): lieber kein Datum als ein falsches.
    return undefined;
  }
}

/** Quelldateien je Pfad: der Seitenordner plus die Inhaltsdatei dazu. */
function quellen(pfad: string): string[] {
  const ordner =
    pfad === "/" ? "app/page.tsx" : pfad === "/en/" ? "app/en/page.tsx" : `app${pfad}`;
  const name = pfad.replace(/^\/(en\/)?/, "").replace(/\/$/, "");
  const inhalt = pfad.startsWith("/en")
    ? `lib/content/en/${name === "en" || !name ? "start" : "seiten"}.ts`
    : `lib/content/${name || "start"}.ts`;
  const extra =
    pfad === "/" || pfad === "/en/"
      ? ["components/golden-calm", "lib/content/golden-calm.ts"]
      : [];
  return [ordner, inhalt, ...extra];
}

/**
 * Erzeugt sitemap.xml beim Bauen.
 *
 * Jede deutsche Seite traegt ihre englische Entsprechung als
 * `alternates.languages` bei sich - und umgekehrt. Google verlangt genau
 * das: Der hreflang-Verweis muss in BEIDE Richtungen zeigen, sonst wird er
 * ignoriert. Beides aus lib/sprache.ts, damit die Zuordnung nur an einer
 * Stelle gepflegt wird.
 *
 * Die Bestaetigungsseite nach dem Formularversand fehlt bewusst - sie traegt
 * `noindex` und hat ohne vorherige Anfrage keinen Sinn.
 */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const sprachpaar = (de: string, en: string) => ({
    languages: {
      "de-DE": `${seite.domain}${de}`,
      en: `${seite.domain}${en}`,
    },
  });

  /* Deutsche Seiten. changefreq und priority fehlen bewusst: Google
     ignoriert beide. */
  const deutsch = UI.de.navigation.map((eintrag) => {
    const en = PAARE[eintrag.pfad];
    return {
      url: `${seite.domain}${eintrag.pfad}`,
      lastModified: geaendert(quellen(eintrag.pfad)),
      ...(en ? { alternates: sprachpaar(eintrag.pfad, en) } : {}),
    };
  });

  /* Englische Seiten - vollwertig indexiert, aber nachrangig: Gesucht wird
     diese Praxis auf Deutsch. */
  const englisch = UI.en.navigation.map((eintrag) => {
    const de = Object.keys(PAARE).find((k) => PAARE[k] === eintrag.pfad);
    return {
      url: `${seite.domain}${eintrag.pfad}`,
      lastModified: geaendert(quellen(eintrag.pfad)),
      ...(de ? { alternates: sprachpaar(de, eintrag.pfad) } : {}),
    };
  });

  /* Ortsseiten - nur auf Deutsch, kein Sprachpaar. Priorisiert direkt
     hinter der Startseite: Sie sind der Grund, warum jemand aus Sinzig oder
     Remagen die Seite ueberhaupt findet, und tragen die Suchbegriffe, auf
     die es ankommt. */
  const orte = ortsseiten.map((ort) => ({
    url: `${seite.domain}${ortsPfad(ort.slug)}`,
    lastModified: geaendert([
      `app${ortsPfad(ort.slug)}`,
      "lib/content/orte.ts",
      "components/Ortsseite.tsx",
      /* Die Ortsseiten zeigen dieselben Abschnitte wie die Startseite. */
      "components/golden-calm",
      "lib/content/golden-calm.ts",
    ]),
  }));

  /* Rechtstexte und einfache Sprache - nur auf Deutsch, ohne Sprachpaar. */
  const weitere = rechtsnavigation
    .filter((eintrag) => !eintrag.pfad.startsWith("/en"))
    .map((eintrag) => ({
      url: `${seite.domain}${eintrag.pfad}`,
      lastModified: geaendert([`app${eintrag.pfad}`]),
    }));

  return [...deutsch, ...orte, ...englisch, ...weitere];
}
