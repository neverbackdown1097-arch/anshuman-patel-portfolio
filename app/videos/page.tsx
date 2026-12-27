import type { Metadata } from "next";
import { site } from "@/content/site";
import { getCollection } from "@/content/collections";
import { CollectionPage } from "@/components/collection-page";

const collection = getCollection("videos");

export const metadata: Metadata = {
  title: collection.seoTitle,
  description: collection.description,
  alternates: { canonical: "/videos" },
  openGraph: { url: "/videos", title: `${collection.label} — ${site.name}` },
};

export default function Page() {
  return <CollectionPage collection={collection} />;
}
