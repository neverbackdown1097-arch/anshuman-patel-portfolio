import Image from "next/image";
import Link from "next/link";
import { collectionProjects, collections, type Collection } from "@/content/collections";
import { Eyebrow, LineReveal, Reveal } from "./reveal";
import { WorkGrid } from "./work-grid";
import { accentLast } from "./accent";

/**
 * Links to the portfolio's pages, one card each with its newest cover.
 * Used under the home page selection and at the foot of every collection page.
 */
export function CollectionCards({ exclude, className = "" }: { exclude?: Collection["slug"]; className?: string }) {
  const items = collections.filter((c) => c.slug !== exclude);
  return (
    <ul className={`grid gap-4 md:gap-6 ${items.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"} ${className}`}>
      {items.map((c) => {
        const list = collectionProjects(c);
        const cover = list[0];
        return (
          <li key={c.slug} className="min-w-0">
            <Link
              href={`/${c.slug}`}
              className="group relative flex aspect-[16/10] flex-col justify-between overflow-hidden border border-line bg-coal p-5 md:p-6"
            >
              {cover && (
                <Image
                  src={cover.media.poster}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover opacity-35 transition-[opacity,transform] duration-700 group-hover:scale-[1.04] group-hover:opacity-55"
                />
              )}
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
              <span className="label relative text-bone/80">
                {String(list.length).padStart(2, "0")} projects
              </span>
              <span className="relative flex items-end justify-between gap-4">
                <span className="display text-[clamp(2.2rem,5vw,3.6rem)] leading-none text-bone">{c.label}</span>
                <span aria-hidden className="label pb-1 text-signal transition-transform duration-500 group-hover:translate-x-1">
                  View →
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function CollectionPage({ collection }: { collection: Collection }) {
  const projects = collectionProjects(collection);
  return (
    <div className="shell pb-28 pt-[calc(var(--nav-h)+4rem)] md:pb-40 md:pt-[calc(var(--nav-h)+7rem)]">
      <Eyebrow index={String(projects.length).padStart(2, "0")}>{collection.label}</Eyebrow>
      <LineReveal
        as="h1"
        immediate
        lines={accentLast(collection.headline)}
        className="display mt-8 text-[clamp(3.4rem,12vw,11rem)] text-bone"
      />
      <Reveal delay={0.3}>
        <p className="mt-8 max-w-xl text-lg text-bone/75">{collection.intro}</p>
      </Reveal>

      <div className="mt-16 md:mt-24">
        <WorkGrid projects={projects} />
      </div>

      <section aria-labelledby="more-work" className="mt-28 border-t border-line pt-12 md:mt-40 md:pt-16">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 md:mb-10">
          <h2 id="more-work" className="label text-dim">
            More work
          </h2>
          <Link href="/work" className="label link-underline text-bone/85">
            Full project index →
          </Link>
        </div>
        <CollectionCards exclude={collection.slug} />
      </section>

      <Reveal className="mt-20 flex flex-wrap items-center justify-between gap-6">
        <p className="font-serif text-3xl italic text-bone/90 md:text-4xl">Have something in mind?</p>
        <Link href="/#contact" className="label bg-bone px-6 py-4 text-ink transition-colors hover:bg-signal">
          Let&apos;s work together ↗
        </Link>
      </Reveal>
    </div>
  );
}
