import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Leiser Textverweis am Ende eines Startseiten-Abschnitts.
 *
 * Startseite und Ortsseiten verwiesen bisher nur auf Kontakt und die
 * anderen Orte - nie auf Behandlung, Ablauf oder Ueber mich. Damit fehlte
 * Besuchern der Weg zur Vertiefung und Google das Signal, welche
 * Unterseiten wichtig sind. Bewusst als Text statt Knopf: Der einzige
 * laute Aufruf auf diesen Seiten bleibt der Anruf.
 */
export default function GcWeiter({
  text,
  pfad,
  className,
}: {
  text: string;
  pfad: string;
  className?: string;
}) {
  return (
    <p className={className}>
      <Link
        href={pfad}
        className="group inline-flex min-h-[2.75rem] items-center gap-2 text-[1rem] underline decoration-[var(--gc-gold)] underline-offset-[6px] transition-colors hover:text-[var(--gc-text)]"
        style={{ color: "var(--gc-text-leise)" }}
      >
        {text}
        <ArrowRight
          className="size-4 flex-none transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>
    </p>
  );
}
