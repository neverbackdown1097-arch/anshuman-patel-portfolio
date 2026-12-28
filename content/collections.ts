import { publishedProjects, type Project } from "./projects";

/** The portfolio's top-level pages, each a filtered view of the projects. */
export type Collection = {
  slug: "videos" | "kinetic-typography" | "design";
  /** Nav and card label. */
  label: string;
  /** Page headline, one entry per line; the last word of the last line is accented. */
  headline: string[];
  intro: string;
  seoTitle: string;
  description: string;
  match: (p: Project) => boolean;
};

export const collections: Collection[] = [
  {
    slug: "videos",
    label: "Videos",
    headline: ["Films that", "move."],
    intro:
      "Brand films, cinematic stories, motion graphics, 3D, explainers and social edits. Every film opens with a short case study on the idea, the edit, the motion and the sound.",
    seoTitle: "Videos — Brand Films, Motion Graphics & Social Edits",
    description:
      "Video editing and motion design by Anshuman Patel: brand films, cinematic storytelling, 3D animation, explainers, travel films and social media videos, each with a case study.",
    match: (p) => p.kind !== "design",
  },
  {
    slug: "kinetic-typography",
    label: "Kinetic Type",
    headline: ["Words that", "perform."],
    intro:
      "Typography as the main character: titles, lyrics, voiceover and ideas set in motion, cut to the beat and built to be read on a phone.",
    seoTitle: "Kinetic Typography — Motion Type Films",
    description:
      "Kinetic typography films by Anshuman Patel: type-led motion design, lyric and voiceover typography, and typographic brand films, each with a case study.",
    match: (p) => p.categories.includes("Kinetic Typography"),
  },
  {
    slug: "design",
    label: "Design",
    headline: ["Still frames,", "strong ideas."],
    intro:
      "Posters, key visuals, logo design, photo manipulation and web design. The same eye for composition, light and type that drives the films, held in a single frame.",
    seoTitle: "Design — Posters, Photo Manipulation & Web Design",
    description:
      "Graphic design by Anshuman Patel: posters, key visuals, logos, photo manipulation and web design built in Photoshop and Illustrator, each with process stills.",
    match: (p) => p.kind === "design",
  },
];

export const collectionProjects = (c: Collection) => publishedProjects.filter(c.match);

export const getCollection = (slug: Collection["slug"]) => collections.find((c) => c.slug === slug)!;
