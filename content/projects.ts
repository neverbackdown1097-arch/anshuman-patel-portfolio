/**
 * ─────────────────────────────────────────────────────────────────────────
 *  PROJECTS — every card, filter, case study, sitemap entry and VideoObject
 *  comes from this list. To add a project:
 *    1. Put the master render in your media source folder and add a job for
 *       it in scripts/prepare-media.mjs (poster/still timestamps).
 *    2. Run `npm run media <slug>` — it writes /public/media/<slug>/…
 *    3. Copy an entry below, change the slug and the copy.
 *  Media can also be absolute URLs (Vimeo/Mux/R2/Cloudinary MP4 links).
 *  Set `placeholder: true` on unfinished entries: they get a visible
 *  "Placeholder" tag and are kept out of the sitemap and structured data.
 * ─────────────────────────────────────────────────────────────────────────
 */

import type { Format } from "@/lib/format";
import ownTheElements from "./breakdowns/own-the-elements.json";
import myAIcademy from "./breakdowns/myaicademy-promo.json";

export const categories = [
  "Motion Graphics Design",
  "Cinematic Storytelling",
  "Kinetic Typography",
  "Brand Films",
  "Social Media Videos",
  "Travel Films",
  "SaaS & Product Videos",
  "3D Animation",
  "Video Essays",
  "UI & Web Design",
  "Logo & Brand Identity",
  "Poster & Print Design",
  "Photo Manipulation",
] as const;

export type Category = (typeof categories)[number];

export type Still = { src: string; alt: string };

/** Raw-vs-final "edit room" data. Built from content/breakdowns/<slug>.json. */
export type Breakdown = {
  rawReel: string;
  rawPoster: string;
  finalReel: string;
  finalPoster: string;
  /** Frame rate of the cut list below. */
  fps: number;
  /** The final cut, shot by shot: frames [from, to) and the raw source used (id null = no footage). */
  clips: { from: number; to: number; id: string | null; label: string; width?: number; height?: number; fps?: number }[];
  pairs: { key: string; title: string; changes: string[]; raw: string; final: string }[];
  stats: { delivered: number; used: number; shots: number; rawSeconds: number; finalSeconds: number };
  extras: { value: string; label: string }[];
  /** Optional wording overrides, e.g. "Before / After" when the source is a delivered edit, not raw rushes. */
  display?: {
    eyebrow?: string;
    headline?: [string, string];
    intro?: string;
    rawTag?: string;
    finalTag?: string;
    rawMeta?: string;
    finalCaption?: string;
    compareTitle?: string;
    /** Replaces the measured stats strip entirely. */
    stats?: { value: string; label: string }[];
  };
};

type BreakdownJson = Omit<Breakdown, "rawReel" | "rawPoster" | "finalReel" | "finalPoster" | "pairs" | "extras" | "display"> & {
  pairs: { key: string; title: string; changes: string[] }[];
  display?: Omit<NonNullable<Breakdown["display"]>, "headline"> & { headline?: string[] };
};

const breakdown = (slug: string, json: BreakdownJson, extras: Breakdown["extras"] = []): Breakdown => ({
  rawReel: `/media/${slug}/raw.mp4`,
  rawPoster: `/media/${slug}/raw-poster.jpg`,
  finalReel: `/media/${slug}/film.mp4`,
  finalPoster: `/media/${slug}/poster.jpg`,
  fps: json.fps,
  clips: json.clips,
  stats: json.stats,
  pairs: json.pairs.map((p) => ({
    key: p.key,
    title: p.title,
    changes: p.changes,
    raw: `/media/${slug}/compare/${p.key}-raw.jpg`,
    final: `/media/${slug}/compare/${p.key}-final.jpg`,
  })),
  extras,
  display: json.display && {
    ...json.display,
    headline: json.display.headline ? [json.display.headline[0], json.display.headline[1]] : undefined,
  },
});

export type Project = {
  slug: string;
  title: string;
  /** Optional full title for search results and sharing, when `title` is a shortened display version. */
  seoTitle?: string;
  /** Short line under the title, e.g. the film's tagline. */
  subtitle: string;
  /** Brand the work was made for. Leave undefined for self-initiated work. */
  brand?: string;
  /** Plain-language context, e.g. "Self-initiated film". */
  context: string;
  /** Publication date (YYYY-MM-DD). */
  date: string;
  categories: Category[];
  format: Format;
  /** Running time in seconds. */
  duration: number;
  /** One or two sentences for cards and meta descriptions. */
  summary: string;
  role: string[];
  /** Software you want to show. Leave empty to hide the row. */
  tools: string[];
  /** Third-party material used (music, stock). Shown on the case study. */
  credits: string[];
  /** "design" = a still design (no film): shown full size instead of a video player. */
  kind?: "design";
  media: {
    /** Absent on design projects. */
    film?: string;
    /** Design projects: the full-resolution artwork shown in place of the film. */
    full?: { src: string; width: number; height: number; alt: string };
    preview?: string;
    poster: string;
    posterAlt: string;
    stills: Still[];
  };
  /** Case-study sections. Omit any you don't want to show. */
  story: {
    overview: string;
    challenge?: string;
    concept?: string;
    edit?: string;
    motion?: string;
    sound?: string;
    color?: string;
  };
  placeholder?: boolean;
  /** Optional raw-vs-final section shown under the film. */
  breakdown?: Breakdown;
  /** Optional numbered frame sequence the visitor scrubs by scrolling. */
  scrollSequence?: ScrollSequenceData;
};

export type ScrollSequenceData = {
  /** Folder under /public, e.g. "/media/slug/frames". Files are <prefix><n padded>.<ext>, numbered from 1. */
  dir: string;
  prefix: string;
  digits: number;
  ext: string;
  count: number;
  /** Phases end at the given frame (inclusive) and set the overlay copy. */
  phases: { end: number; label: string; title: string; body: string }[];
};

const media = (slug: string, posterAlt: string, stills: string[]) => ({
  film: `/media/${slug}/film.mp4`,
  preview: `/media/${slug}/preview.mp4`,
  poster: `/media/${slug}/poster.jpg`,
  posterAlt,
  stills: stills.map((alt, i) => ({ src: `/media/${slug}/still-${i + 1}.jpg`, alt })),
});

/** Media for a still design: full artwork + poster + detail stills, no film. */
const design = (
  slug: string,
  full: { width: number; height: number; alt: string },
  posterAlt: string,
  stills: string[],
  ext: "png" | "jpg" = "png",
) => ({
  full: { src: `/media/${slug}/full.${ext}`, ...full },
  poster: `/media/${slug}/poster.jpg`,
  posterAlt,
  stills: stills.map((alt, i) => ({ src: `/media/${slug}/still-${i + 1}.jpg`, alt })),
});

export const projects: Project[] = [
  {
    slug: "the-power-of-one-frame",
    title: "The Power of One Frame",
    subtitle: "Make them feel it.",
    context: "Self-initiated film",
    date: "2026-10-22",
    categories: ["Cinematic Storytelling", "Motion Graphics Design"],
    format: "16:9",
    duration: 68.5,
    summary:
      "A cinematic short about the craft of editing itself — rhythm, detail and feeling, cut to voice and music.",
    role: ["Concept", "Editing", "Motion design", "Sound design", "Color grading"],
    tools: [],
    credits: ["Footage: licensed stock (Pexels)", "Music: “Miss You” by Eugenio Mininni (Mixkit)"],
    media: media("power-of-one-frame", "Extreme close-up of an eye under the title MAKE THEM FEEL IT, from The Power of One Frame cinematic short", [
      "A woman's face in dappled, warm light",
      "Rain-soaked city street at night lit by neon reflections",
      "Split-screen before-and-after colour grade on a portrait",
      "A woman smiling with her eyes closed, holding yellow flowers",
    ]),
    story: {
      overview:
        "A 68-second film that argues for the power of a single frame — and tries to prove it with every cut.",
      challenge:
        "Make a case for editing using nothing but editing. No product, no client message: the film has to earn attention on its own in about a minute.",
      concept:
        "One idea per beat — FEEL. FRAMES. RHYTHM. DETAILS. — each set over an image that embodies it: an eye, breaking surf, a city at night, a watch movement.",
      edit:
        "Built in six voiced blocks. Key words in the narration are pinned to the exact frame where the type lands, and the cut breathes in a held dip before the final line.",
      motion:
        "Restrained condensed titles, plus a mock edit-suite sequence — timeline, colour wheels, curves — that shows the work behind the picture.",
      sound:
        "Voiceover over a restructured music edit: the full entry, the dip and the closing slam are each moved to land on a story beat.",
      color:
        "Shot-by-shot exposure and white-balance matching, then four looks — night, warm, epic and craft — with gentle halation. Mastered in 4K at 24 fps.",
    },
  },
  {
    slug: "codevibe-saas-brand-film",
    title: "From First Idea to Production",
    subtitle: "Your next big idea deserves more than just code.",
    brand: "Codevibe",
    context: "SaaS brand film for Codevibe",
    date: "2026-10-24",
    categories: ["SaaS & Product Videos", "Motion Graphics Design", "Brand Films"],
    format: "16:9",
    duration: 58,
    summary:
      "A 58-second SaaS-style brand film for Codevibe, built from the studio's real website, screens and brand system — mastered in 4K.",
    role: ["Concept", "Motion design", "UI animation", "Editing", "Sound design"],
    tools: [],
    credits: ["Music: “Your Breath” by Eugenio Mininni (Mixkit)", "Sound effects: custom-designed", "Interface: Codevibe's own website and screens"],
    media: media("codevibe-saas-film", "WE TURN IDEAS INTO DIGITAL PRODUCTS THAT SCALE beside floating Codevibe website and phone screens on dark navy", [
      "Three phone screens showing analytics and checkout for the Mobile Applications chapter",
      "An AI processing node pulling in emails, forms, documents and spreadsheets for the AI & Automation chapter",
      "Type specimen, colour swatches and a Launch day card for the UI/UX Design chapter",
      "Codevibe website and case-study screens floating in depth around a soft blue glow",
    ]),
    story: {
      overview:
        "A premium SaaS-style film that walks through what Codevibe builds — web, mobile, AI, cloud and design — and how it works with clients, in under a minute.",
      challenge:
        "Make a services company feel like a product. Five services and a full delivery process had to read clearly in 58 seconds without turning into a slideshow.",
      concept:
        "Everything is real: the fonts, colours and screens come straight from codevibe.in. Floating browser and phone panels, a single glowing trace line and numbered chapters give it the calm confidence of a product launch film.",
      edit:
        "Six acts: the hook, the promise, five service chapters (01–05), the working principles, the journey from first idea to production, and the logo lock-up with a call to action.",
      motion:
        "Panels assemble in 3D depth, interface elements animate the way the real product would, and every headline reveals line by line in Space Grotesk.",
      sound:
        "A 120 bpm track re-mapped to the edit — a pulse for the hook, a breakdown for the principles, a re-entry for the journey and a clean resolve on the logo — plus custom interface sounds for ticks, traces and confirmations.",
      color:
        "Codevibe's own navy, blue and teal. Soft glows and deep navy gradients keep it premium and readable at any size. Mastered in 4K.",
    },
  },
  {
    slug: "give-me-10-seconds",
    title: "Give Me 10 Seconds",
    subtitle: "The art of training your attention.",
    context: "Self-initiated After Effects motion design film",
    date: "2026-12-31",
    categories: ["Motion Graphics Design", "Video Essays", "Social Media Videos"],
    format: "9:16",
    duration: 89,
    summary:
      "An 89-second vertical film that asks the viewer for ten seconds before they scroll, then uses them. Halfway through, the film stops explaining and runs a real ten-second breathing exercise, then turns the moment your mind wanders into the point: noticing and coming back is the practice. Designed and animated entirely in After Effects with built-in effects only.",
    role: ["Art direction", "Motion design", "Kinetic typography", "Sound design", "Edit", "After Effects scripting"],
    tools: ["After Effects", "ExtendScript"],
    credits: [
      "Design and animation: built in After Effects 2025 with built-in effects only. Interface cards, icons, neurons, sphere and diagrams are original shapes; no plugins, templates or generated video",
      "Voiceover: synthetic voice (Microsoft Andrew Multilingual)",
      "Music and sound effects: original, written in code for this film. Piano samples: Salamander Grand Piano by Alexander Holm (CC BY 3.0); strings: VSCO-2 Community Edition by Versilian Studios (CC0)",
      "Photographs: CC0 images by Ali Inay, Ajith R N, Alvin Balemesa, Charos Pix and David Straight; anatomical plate by Johannes Sobotta (1909, public domain)",
      "Type: Inter",
      "Science: Petersen & Posner (2012), Hasenkamp et al. (2012), Lutz et al. (2008), Smallwood & Schooler (2015), Tang, H\u00f6lzel & Posner (2015) and others",
      "1080 \u00d7 1920, 30 fps. Also composed separately as 16:9 and 4:3 versions",
    ],
    media: media("give-me-10-seconds", "GIVE ME 10 SECONDS. with the zero of the 10 formed by a glowing glass sphere, notification cards floating in the dark teal background", [
      "FOCUS. and DISTRACTION. on a web of drawn neurons around the glass sphere, with a ring tracing the loop between them",
      "JUST NOTICE YOUR BREATH. above the glass sphere counting down at 6, a teal ring closing around it",
      "THE RETURN IS THE REP. in large white type over faint neuron lines, underlined in teal",
      "NEUROPLASTICITY. under a fan of glowing pathways, labelled Conceptual illustration, not a brain scan, with the note Benefits depend on the type, duration and consistency of practice",
    ]),
    story: {
      overview:
        "A self-initiated motion design film about attention: not staying perfectly focused, but noticing when your mind wanders and guiding it back. It is built to be watched on a phone, by someone who is about to scroll past it.",
      challenge:
        "Most attention content tells you to focus. This film had to make the viewer actually do it for ten seconds inside a vertical feed, and it had to stay honest about the science. Mindfulness research shows small benefits that depend on the type, duration and consistency of practice, and one study found no structural brain change from an eight-week course, so the film never claims that ten seconds changes your brain, and says on screen that it won't reverse brain ageing.",
      concept:
        "A single glass sphere is your attention. It forms the zero of the 10 in the title, sits at the centre of the neuron web, becomes the breathing countdown and returns on the end card. Teal stands for focus and orange for distraction, so the loop between them reads at a glance.",
      edit:
        "Eight scenes: the hook, a wall of distractions that ends in sudden silence, how attention works, the exercise, redirection, neuroplasticity, life and the end card. The countdown runs for exactly ten seconds with no voice over it. Straight after, THE RETURN IS THE REP lands, and the end card asks how many times your mind wandered, then loops back into the first frame.",
      motion:
        "Everything is animated in After Effects, built with ExtendScript from a shared kit and finished by hand in the saved project. Headlines are live text layers with text animators; the countdown, ring and sphere all read from one exercise controller, and the orbiting notification cards are driven by flow, burst and dim controls. The neurons are labelled \u201cConceptual illustration, not a brain scan\u201d. The 9:16, 16:9 and 4:3 masters each hold their own versions of the eight scenes, composed separately for that shape.",
      sound:
        "An original score and effects written in code, using sampled piano, cello, viola and violins, with no loops or stock tracks. The distraction scene drops into silence before the explanation begins, and the voice stays quiet for the whole ten-second count so the viewer is left alone with their breath.",
      color:
        "Deep teal darkness with a glowing glass sphere, orange only for distraction, and warm real photographs (morning light, tea at a window, an evening sky) for the moments that make life meaningful.",
    },
  },
  {
    slug: "the-attention-economy",
    title: "The Attention Economy",
    subtitle: "Everyone wants a piece of your mind.",
    context: "Self-initiated 3D motion design film",
    date: "2026-12-29",
    categories: ["Motion Graphics Design", "3D Animation", "Video Essays"],
    format: "16:9",
    duration: 62,
    summary:
      "A 62-second 3D film about what your attention is worth, and who is buying it. One red object stands for your attention and never leaves the frame: it is sold in a marketplace of screens, tracked by the algorithm, spent on the moments you miss, built into who you become, and finally handed back. Built entirely in code in Three.js and HyperFrames, with an original score.",
    role: ["Concept", "Art direction", "3D motion design", "Typography", "Sound design", "Edit"],
    tools: ["HyperFrames", "Three.js", "Node.js"],
    credits: [
      "Film, 3D scenes, type and animation: MOONWALKEDITOR, built in code for this film",
      "Voiceover: synthetic voice (Microsoft Brian Multilingual)",
      "Music: original score written in code. Piano samples: Salamander Grand Piano by Alexander Holm (CC BY 3.0)",
      "Sound effects: mostly synthesised for the film; boom, hit and whooshes from Pixabay",
      "Photographs inside the scenes: CC0 images from Wikimedia Commons and others, plus Unsplash and Pexels photos",
      "Head form: MakeHuman base mesh (CC0)",
      "Type: Bodoni Moda, Playfair Display, Manrope and Inter Tight",
      "1920 \u00d7 1080, 30 fps. Also composed separately as 9:16 and 4:3 versions",
    ],
    media: media("the-attention-economy", "THE ATTENTION ECONOMY above a glass block holding a black-and-white eye with a phone feed reflected in it, a barcode wrapped around its base, on a white plinth", [
      "A marketplace of phone screens, hearts and price tags, a 0.8 SEC tag hanging over the feed while a red dotted line runs through it",
      "WATCH. in heavy 3D type beside a glass phone, its feed, heart and signal bars following a red dot along a black ribbon",
      "A head built from photo fragments on a black stand, its cut-open band spelling ATTENTION between two red dots",
      "YOUR ATTENTION. and YOUR CHOICE. either side of a porcelain eye whose pupil is the red sphere",
    ]),
    story: {
      overview:
        "A self-initiated 3D film on the attention economy: the idea that every pause, click and second of watching is a signal, and that what we give away is not only time but unfinished ideas, half-heard conversations and moments we were only present for on paper.",
      challenge:
        "Attention is invisible, and the easy picture for it is stock footage of people staring at phones. The film needed a single visual idea that could carry an abstract argument for a full minute, then end on a question rather than a lecture.",
      concept:
        "One rule holds the film together: a single red object is your attention, and it never leaves the frame. It gets sold, tracked, spent and buried, and in the end it is handed back. Everything else stays black, white and grey, so the red reads instantly, and the memories in the cost scene are the film's only warm colour.",
      edit:
        "Eight scenes, each handing over to the next through an object instead of a cut. An eye sealed in a glass block lands YOU ARE THE PRODUCT on the bass hit, and the camera dives through its barcode; the bars become shop walls that spell ATTENTION ECONOMY. PAUSE, CLICK, WATCH and RETURN act out the algorithm; an hourglass of moments dissolves into fragments that build a head cut open to ATTENTION, THOUGHTS and IDENTITY. It all comes apart until one red sphere is left, which becomes the pupil of a final eye and then lands in the play symbol of the MOONWALKEDITOR mark.",
      motion:
        "The 3D is real-time Three.js inside HyperFrames, rendered frame by frame. Soft shadows, depth of field and motion blur come from averaging many sub-frames per frame. Word timings drive both the animation and the captions. The 16:9, 9:16 and 4:3 versions each have their own camera path, word positions and object layout; nothing is cropped from another version. Here objects and words sit side by side and the camera moves sideways.",
      sound:
        "An original score written in code around a sampled piano, with sound design that is mostly synthesised. The music stops completely as the last red sphere is left, so the closing question is heard with no music under it. Mastered to -14 LUFS.",
      color:
        "A quiet porcelain palette of white, grey and black, so the single red object always leads the eye. The only warm tones are the photographs of the moments you miss.",
    },
  },
  {
    slug: "the-zeigarnik-effect",
    title: "The Zeigarnik Effect",
    subtitle: "Why your brain hates unfinished stories.",
    context: "Self-initiated motion design explainer",
    date: "2026-12-28",
    categories: ["Motion Graphics Design", "Video Essays", "Kinetic Typography"],
    format: "16:9",
    duration: 87,
    summary:
      "An 87-second psychology film about why unfinished things stay on your mind. A single line draws a circle and stops before it closes, then runs through an unsent message, a progress bar stuck at 87% and a call that keeps moving to next week, before the film turns: not every open loop needs closing. Made in code with animated, colour-coded captions and an original score.",
    role: ["Script", "Art direction", "Motion design", "Kinetic typography", "Sound design", "Edit"],
    tools: ["HyperFrames", "Three.js", "GSAP", "Node.js"],
    credits: [
      "Scenes, interface cards and type: made in code for this film, no stock footage or images",
      "Voiceover: synthetic voice (Microsoft Brian Multilingual)",
      "Music: original score written in code around a sampled piano, with pads, a low drone and soft pulses",
      "Sound effects: boom, hit, riser and whooshes from a sound library; every other effect synthesised for the film",
      "Type: Jost, with Nothing You Could Do for the handwriting and Bricolage Grotesque for the captions",
      "Science: Zeigarnik (1927); Ghibellini & Meier (2025) meta-analysis",
      "1920 \u00d7 1080, 30 fps. Also composed separately as 9:16 and 4:3 versions",
    ],
    media: media("the-zeigarnik-effect", "WHY DOES YOUR BRAIN REMEMBER WHAT YOU NEVER FINISHED? beside a white circle that stops just short of closing, its open end glowing amber, on black", [
      "THIS WEEK, MAYBE: a dark calendar card where the amber CALL HOME task is dragged on to another day again",
      "The loop of intention, interruption, unfinished memory and mental return, with CALL HOME and a progress bar at 87% caught inside",
      "THE ZEIGARNIK EFFECT assembled from broken 3D letters, with one piece of the K still missing, above the name of psychologist Bluma Zeigarnik",
      "NOT EVERYTHING NEEDS YOUR COMPLETION. on ivory, the O of COMPLETION left as an open ring",
    ]),
    story: {
      overview:
        "A self-initiated psychology explainer on the Zeigarnik effect: why an unfinished conversation, a half-done task or an unanswered question can keep pulling your attention back long after you have moved on.",
      challenge:
        "The effect is famous, but the evidence is mixed. Bluma Zeigarnik reported in 1927 that interrupted tasks were often recalled better, and a 2025 meta-analysis found no general memory advantage, only a tendency to go back to unfinished tasks. The film had to make the feeling recognisable and still say \u201ccan sometimes\u201d honestly, so it shows \u201cA tendency, not a rule\u201d on screen and labels its diagram \u201cIllustration of the idea, not study data\u201d.",
      concept:
        "One line draws a circle and stops before it closes, and that open ring carries the whole film. Colour has one job each: amber always means unresolved, blue means attention. Everyday open loops are drawn as interface cards: a \u201cWe need to talk\u2026\u201d message, a bar stuck at 87%, a notebook line that breaks off at \u201cI never got to say\u201d, and a calendar where \u201cCall home\u201d keeps sliding to another day.",
      edit:
        "Six scenes: the unfinished question, the story everyone recognises, the invisible loop, the discovery, the twist and the final message. The picture freezes for the discovery, the title assembles from broken letters with one piece missing, and that piece only locks in after the name Bluma Zeigarnik is spoken. In the twist the circle, bar, sentence and lines close in turn and light fills the frame, but the last O of COMPLETION stays open.",
      motion:
        "Every scene is drawn in a Three.js canvas inside a HyperFrames composition and animated with GSAP. The type is turned into 3D outlines in code, so letters can break, hold an open O or close a loop. Captions are a separate animated layer: key words are set in an amber block that stops short, a blue block for attention, or handwriting. The 16:9, 9:16 and 4:3 versions are composed separately: here the ring sits beside the type and the line travels sideways.",
      sound:
        "The score is written in code with a sampled piano, warm pads, a low drone and soft electronic pulses. It follows the film's idea: a phrase climbs to B, one note short of home, and stops there, and only resolves when a circle closes at 0:57.8 and again at 1:23.5. Effects are placed on the picture's own cues, the music ducks under the voice, and the mix is mastered to -14 LUFS.",
      color:
        "Near-black for the open loops, with amber for anything unresolved and blue for attention. When the loops close, the frame floods with ivory light and the type turns to ink, before the final message returns to dark.",
    },
  },
  {
    slug: "moonwalkeditor-orbit-identity",
    title: "MOONWALKEDITOR — Orbit Logo",
    subtitle: "An M, a play button and an orbit, in one mark.",
    context: "Personal brand identity",
    date: "2026-12-28",
    categories: ["Logo & Brand Identity"],
    kind: "design",
    format: "16:9",
    duration: 0,
    summary:
      "The official logo for MOONWALKEDITOR, Anshuman Patel's editing and motion design brand. A geometric M hides a play triangle in its left leg, and a tilted orbit ring cuts through the letter, so one mark says editor, video and moon at once. It is delivered as a full logo system: metallic and flat versions, a horizontal lockup, a small-size icon and Instagram profile pictures.",
    role: ["Logo design", "Brand identity", "Illustrator scripting"],
    tools: ["Illustrator", "ExtendScript", "Python"],
    credits: [
      "Master file: one Illustrator document with nine artboards, plus SVG and 3000 px PNG exports",
      "Colours: Obsidian Black, Pure White and an Electric Silver metallic gradient",
    ],
    media: design(
      "moonwalkeditor-orbit-identity",
      {
        width: 3840,
        height: 2160,
        alt: "MOONWALKEDITOR logo: a metallic silver M with a play triangle and a tilted orbit ring, above the MOONWALKEDITOR wordmark and a small four-point star, on black",
      },
      "MOONWALKEDITOR logo: a metallic M crossed by an orbit ring above the wordmark, on black",
      [
        "The symbol on its own: the metallic M, play triangle and orbit ring on black",
        "Flat black primary logo on white, symbol above the MOONWALKEDITOR wordmark",
        "Horizontal lockup in flat white: the symbol beside the wordmark, for headers and video end cards",
        "Profile pictures at large, medium and small sizes, in metallic on black and flat black on white",
      ],
      "jpg",
    ),
    story: {
      overview:
        "MOONWALKEDITOR is the name Anshuman edits and designs under. The logo had to work as a channel avatar, a watermark on a reel and a title card at 4K, so it was built as a system rather than a single picture.",
      challenge:
        "Most editor logos lean on a literal play button or a film strip. The mark needed to be read as an M first, still hint at video and the moon, and stay clear when it shrinks to a profile picture a few millimetres wide.",
      concept:
        "The M is cut from straight bands. The counter of its left leg becomes a play triangle, and the right leg ends in a second, larger triangle pointing back towards it. A thin orbit ring, tilted about 26 degrees, passes in front of one band and behind another, so the M reads as a planet with a moon in orbit.",
      edit:
        "The geometry was worked out in Python first: the band widths, the gaps where the ring crosses the letter, the ring's tilt and taper, and the size of the play triangle. Each version was checked in proof sheets at full size and at small sizes before the final shapes were drawn in Illustrator.",
      motion:
        "An ExtendScript builds the master Illustrator file with nine named artboards: primary metallic, symbol metallic, horizontal metallic, flat white on black, flat black on white, flat symbol, flat horizontal, an Instagram version and a small-size icon. The same scripts export every SVG and PNG, plus this 3840 × 2160 portfolio cover. The small-size icon uses a thicker ring and simplified bands, so it holds up as a favicon. It is the icon in this site's browser tab and navigation.",
      color:
        "The palette is deliberately monochrome: Obsidian Black, Pure White and an Electric Silver gradient that gives the metallic versions a soft brushed-metal light across the bands. The flat one-colour versions are there for watermarks, print and anywhere a gradient would break.",
    },
  },
  {
    slug: "red-cyan-portrait",
    title: "Red / Cyan Portrait",
    subtitle: "A warm available-light portrait, relit in two colours.",
    context: "Self-initiated retouching and relighting study",
    date: "2026-12-27",
    categories: ["Photo Manipulation", "Poster & Print Design"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "A dual-colour studio portrait built in Photoshop from a warm, available-light photograph. The bokeh background becomes a clean lavender-to-violet studio backdrop, and she is relit by two coloured lamps: electric cyan from the left, crimson from the right, with a soft neutral key keeping the face natural between them.",
    role: ["Art direction", "Retouching", "Relighting", "Colour grading", "Photoshop scripting"],
    tools: ["Photoshop", "ExtendScript", "Python"],
    credits: [
      "Original photograph: Ali Pazani on Unsplash",
      "Canvas: 2000 \u00d7 2500 px, 16-bit layered file in nine numbered groups",
    ],
    media: design(
      "red-cyan-portrait",
      {
        width: 2400,
        height: 3000,
        alt: "Red / Cyan Portrait: a young woman with long dark hair looking back over her shoulder, lit cyan from the left and red from the right against a lavender studio backdrop",
      },
      "Red / Cyan Portrait: a woman looking over her shoulder, split between cyan and red light on a lavender backdrop",
      [
        "Photo to final edit: the original warm photograph with bokeh lights beside the finished red and cyan portrait",
        "Detail: her face, cyan on the near cheek, red along the far side and a soft neutral key in the middle",
        "Detail: the parting and crown, where the cyan and red light meet across the hair",
        "Detail: the long hair on the left, carrying the cyan lamp down its lengths",
      ],
      "jpg",
    ),
    story: {
      overview:
        "Red / Cyan Portrait is a personal Photoshop study: an over-the-shoulder portrait shot in warm available light, turned into a graphic two-lamp studio image while the face, eyes and skin still look real.",
      challenge:
        "The original is lit by soft warm light in front of a busy background of out-of-focus lamps, and her long hair blends into it. Coloured gels only look convincing if the light follows the shape of the face, hair and shoulder, so the lighting could not simply be a colour wash painted over the photo.",
      concept:
        "Two coloured lamps on either side of her: cyan from the left, red from the right. A soft key in the centre of the face keeps the skin close to neutral where the two colours meet, and a coloured rim on each edge separates her from a calm lavender-to-violet backdrop.",
      edit:
        "She is cut out with a soft hair matte, computed with closed-form matting in the band around the hair so fine strands and flyaways keep their edges. The light passes are generated in Python: the photo's own shading is evened out, the direction of the face and the rolled form of the hair are estimated from the image, and each lamp is applied with its own falloff and occlusion. The passes are placed in Photoshop as light layers, with skin corrections that neutralise yellow under the cyan light and keep the T-shirt a clean white. This second version softens the hair matte and the key light falloff for a more natural result.",
      motion:
        "An ExtendScript builds the file into nine numbered groups: subject, skin and cloth correction, soft key light, cyan light, red light, coloured rim light, background, contrast and colour grade, and finish. The original photo stays at the bottom untouched. Each lamp has its own mask, so the light can be reshaped by painting it, and every correction is a named layer.",
      color:
        "Electric cyan and crimson are separated with a selective colour layer, with cool violet shadows from a colour balance layer and a soft highlight roll-off on the contrast. A multiply vignette and fine film grain finish the image.",
    },
  },
  {
    slug: "the-paradox-of-choice",
    title: "The Paradox of Choice",
    subtitle: "Why more options can make choosing harder.",
    context: "Self-initiated 3D motion design explainer",
    date: "2026-12-28",
    categories: ["Motion Graphics Design", "3D Animation", "Video Essays", "Kinetic Typography"],
    format: "16:9",
    duration: 86,
    summary:
      "An 86-second 3D motion graphics film about choice overload. One small orange ball stands for the decision: it bursts into a hundred options, becomes a play button in a tunnel of nearly 400 posters, tries path after path, loses its colour to doubt and finally walks through a single door. Drawn entirely in code in one Three.js scene, with no stock footage or images.",
    role: ["Script", "Art direction", "3D motion design", "Kinetic typography", "Sound design", "Edit"],
    tools: ["HyperFrames", "Three.js", "GSAP", "Node.js"],
    credits: [
      "3D scenes, posters, figure and icons: made in code for this film, no outside images or footage. The poster titles are invented",
      "Voiceover: synthetic voice (Microsoft Brian)",
      "Music: \u201cCinematic\u201d by The Mountain, cut into six sections on the bar",
      "Sound effects: boom, hit, riser and whooshes from a sound library; every other effect synthesised for the film",
      "Type: Schibsted Grotesk",
      "1920 \u00d7 1080, 30 fps. Also composed separately as a 9:16 version for Instagram",
    ],
    media: media("the-paradox-of-choice", "TOO MANY CHOICES? in ivory 3D letters, the question mark's dot an orange ball, beside a small figure in a white coat at the mouth of a tunnel of blue posters", [
      "EVALUATE built from its own letters standing on a blue bar chart, branching paths behind it and the orange ball at the end of the word",
      "WHAT IF I CHOSE DIFFERENTLY? above a figure holding the ball in a dim room of plinths, with the options not taken rising as glass ghosts",
      "3 OPTIONS, 3 COMPARISONS on ivory beside 24 OPTIONS, 276 COMPARISONS on blue, where lines join every pair of 24 objects",
      "YOU NEED A DECISION. beside a single lit doorway at the end of a pale path, the small figure walking towards it with the orange ball",
    ]),
    story: {
      overview:
        "A self-initiated explainer on choice overload: why having a hundred options can leave you unable to choose any of them, and why even after choosing you may keep wondering about the ones you didn't pick.",
      challenge:
        "Choice overload is easy to overstate. The research is mixed: some studies find a strong effect, a well-known meta-analysis found an average close to zero, and later work shows it depends on the situation and the person. The film had to make the feeling vivid in 86 seconds and still say \u201ccan\u201d and \u201csometimes\u201d honestly, without turning the caveat into a footnote.",
      concept:
        "One small orange ball stands for the decision, and orange is used for nothing else. It starts the film, becomes the dot of every question mark and full stop, a play button, a fulcrum and a companion on a path, and finally rests as the last full stop. The colours have roles too: midnight for uncertainty, cobalt and silver for the options, ivory for the person and for clarity.",
      edit:
        "Seven scenes, each handing over to the next with a designed move: the burst, the wall of posters, the branching paths, the doubt, two worlds side by side, the clearing and the last line. The silences are planned as carefully as the lines: everything stops dead after \u201cunable to choose anything\u201d, the question \u201cwhat if I chose differently?\u201d is left hanging for five seconds, and the last line is read rather than spoken. The caveat is shown as well as said: on \u201cdepends on the situation and the person\u201d the 24 options are sorted into groups and someone with a clear preference picks at once.",
      motion:
        "Every scene is drawn in one Three.js canvas and animated with GSAP, then rendered to video with HyperFrames. Each verb acts itself out with its own letters: COMPARE balances like scales, EVALUATE becomes a bar chart, IMAGINE changes shape, REJECT falls like dominoes and REPEAT rolls like a drum. The 276 comparisons are plain arithmetic, every possible pair of 24, drawn as lines so you can see how fast they grow. The 16:9 and 9:16 versions are two separate compositions, not a crop: here the two worlds sit side by side and the door moves to the right of the type.",
      sound:
        "The material is the sound: options are wood and small clicks, the decision is a soft bell, doubt is glass, and weight is a low sub hit. Twenty clock ticks follow the hand through the twenty minutes, the dominoes go down in pitch and a counter ticks up to 276. The music is cut into six sections, each a whole number of bars from the last so the pulse never breaks. The voice sits 7 to 14 dB clear of everything else, and the mix is mastered to -14 LUFS.",
      color:
        "Midnight blue for uncertainty, cobalt and silver for the crowd of options, ivory for the person, and one orange for the decision. The film warms as the path opens, the door's light is held back so the walking figure stays readable, and it ends on ink and ivory.",
    },
  },
  {
    slug: "sri-lanka-moving-postcards",
    title: "Moving Postcards from Sri Lanka",
    subtitle: "An island, sent one postcard at a time.",
    context: "Self-initiated travel film",
    date: "2026-12-28",
    categories: ["Travel Films", "Motion Graphics Design", "Social Media Videos"],
    format: "9:16",
    duration: 22.5,
    summary:
      "A 22.5-second vertical travel film that turns aerial footage of Sri Lanka into moving postcards: cards slide in behind a rotoscoped temple spire, a departure-board title settles into SRI LANKA, a strip of nine postcards opens to full frame and a 3D gallery pushes into the hill train on Nine Arch Bridge. Built in After Effects from script and cut on a 100 BPM grid.",
    role: ["Concept", "Edit", "Motion design", "Rotoscoping", "Colour grade", "Sound design"],
    tools: ["After Effects", "ExtendScript", "Python"],
    credits: [
      "Footage: 24 aerial clips from Pexels by Eslam Mohammed Abdelmaksoud, Malik Cil, 7 Zelenskij, Chanaka Herath and Igor Deshkin",
      "Music: \u201cDrawing the Sky\u201d (Mixkit)",
      "Sound effects: Mixkit",
      "Type: Anton and Satoshi",
      "1080 \u00d7 1920, 24 fps, After Effects",
    ],
    media: media("sri-lanka-moving-postcards", "Moving postcards from SRI LANKA in red type above Sigiriya rock at sunrise, with \u201cwish you were here.\u201d and a 7\u00b0N 81\u00b0E postmark", [
      "Tall postcards of the coast, Nine Arch Bridge, the Sigiriya terraces and a waterfall slotted in behind the white spiral spire of Ambuluwawa",
      "SRI LANKA in red departure-board type over a strip of footage, labelled 01 / 09, the indian ocean",
      "A 3D gallery of white-bordered postcards at different depths: Ella's cliffs, a rocky shore, the Sigiriya terraces and a jungle valley",
      "A red and green train crossing the stone arches of Nine Arch Bridge in the jungle, captioned the hill train, nine arch bridge, ella",
    ]),
    story: {
      overview:
        "A self-initiated short travel film for Reels and Shorts. Instead of a run of drone shots, Sri Lanka arrives as a set of moving postcards: framed pieces of footage that slide, stack and open up, until the last one becomes the whole screen.",
      challenge:
        "Aerial travel footage is everywhere, and a montage of beautiful shots alone rarely stops anyone scrolling. The film had to say Sri Lanka within a few seconds, show a lot of the island in 22 seconds, and still feel designed rather than stitched together from stock.",
      concept:
        "Postcards from the island. Every place is a card, and each one has a small lowercase label: the indian ocean, the highlands, galle fort, the falls. The film closes the way a postcard does, with \u201cwish you were here.\u201d and a postmark stamped with the island's coordinates, 7\u00b0N 81\u00b0E.",
      edit:
        "Nine scenes on the music's 100 BPM grid, where one beat is 0.6 seconds. Six cards arrive on the half beats behind the Ambuluwawa spire, the frame collapses to a line on the music's breath, and the title lands on the hit. Then a strip of nine postcards moves one card per beat while it grows to full frame, a 3D gallery tracks past the cards and pushes into the train, the turquoise coast assembles from five slices, and Sigiriya at sunrise closes the film.",
      motion:
        "The whole film was laid out by an ExtendScript file in After Effects. The spire is rotoscoped so the postcards can pass behind it: its edges were measured frame by frame in Python and written back as After Effects mask keyframes. The title flips through letters like a departure board before settling, the strip's counter and place names tick over with each card, and the gallery is a real 3D camera moving past tilted cards at different depths, with motion blur.",
      sound:
        "\u201cDrawing the Sky\u201d from Mixkit, edited so the title and the finale land on its two hits. Every sound effect is placed from the animation's own keyframes: a slide for each postcard, ticks as the title letters flip, whooshes as cards cross the lens, wind, surf and a passing train under each place, and a low hit with a ring-out at the end.",
      color:
        "Twenty-four clips from different drones were balanced shot by shot: casts neutralised, mid-tones matched and saturation lifted slightly, with a little warmth, so the island reads as one trip. Red Anton type, the colour of a postage stamp, sits against the greens and blues, with clean white Satoshi captions and a light film grain over everything.",
    },
  },
  {
    slug: "your-phone-and-boredom",
    title: "Your Phone and Boredom",
    subtitle: "Why does doing nothing feel so uncomfortable?",
    context: "Self-initiated motion design explainer",
    date: "2026-12-27",
    categories: ["Motion Graphics Design", "Video Essays", "Kinetic Typography"],
    format: "16:9",
    duration: 87.5,
    summary:
      "An 87-second explainer about why quiet moments feel boring once your phone is always within reach. It moves from a simple challenge, sitting still for 60 seconds, through the endless swipe, variable rewards and attention switching, to a calmer ending about leaving some moments unfilled. Built entirely in After Effects with native 3D, kinetic type and burned-in captions.",
    role: ["Concept and script", "Motion design", "3D in After Effects", "Kinetic typography", "Compositing", "Sound design and mix"],
    tools: ["After Effects", "ExtendScript", "Node.js", "Python"],
    credits: [
      "Person at the window: Unsplash",
      "Person with headphones: Reynier Carl on Unsplash",
      "Standing person: Satyam Pathak on Unsplash",
      "Hand turning the phone: Unsplash",
      "City, eye and green-screen phone clips: Pixabay",
      "Music: \"Cinematic Ambient\" by Tunetank",
      "Impact sounds: dariocoiro and lordsonny; all other effects synthesised for the film",
      "Voice: synthetic, generated locally",
      "Type: Clash Display and Satoshi",
      "Phone, app icons, notifications and feed drawn for the film, showing no real brand's interface",
    ],
    media: media("your-phone-and-boredom", "YOUR PHONE IS CHANGING YOUR ATTENTION beside a silhouetted person in headphones surrounded by floating phones and notifications", [
      "CAN YOU SIT STILL FOR 60 SECONDS? over a tunnel of glowing screens with a countdown ring",
      "WHY DOES SILENCE FEEL UNCOMFORTABLE? beside a silhouette sitting alone at a window",
      "VARIABLE REWARDS: a row of empty cards with a single glowing star card among them",
      "ATTENTION SWITCHING: a person reading by a window as notifications stack up beside a busy street",
    ]),
    story: {
      overview:
        "Your Phone and Boredom is a self-initiated explainer for LinkedIn and Instagram. It asks a question most people recognise, why an ordinary quiet moment feels so hard once you put the phone down, and answers it in under 90 seconds.",
      challenge:
        "Talk about attention and screens without scaremongering. The script says frequent switching \"can\" make focus harder and that platforms are \"often\" designed for engagement. It makes no claims of permanent damage or diagnosis, uses no statistics, and never mentions dopamine. The visuals had to carry the idea just as carefully.",
      concept:
        "Start with a dare, \"Can you sit still for 60 seconds?\", then show why it is hard: one check becomes ten videos and five apps, every swipe promises something new, and most cards are empty but sometimes one pays. The film then turns the problem around: your brain hasn't forgotten how to be bored, it just gets very few chances, and it ends by asking how long you can stay away.",
      edit:
        "Eight scenes, from the hook to the closing question, are cut to the narration, with key words lifted into large titles at each beat: JUST ONE MINUTE, THEN ANOTHER, AND ANOTHER, NOVELTY, VARIABLE REWARDS, ATTENTION SWITCHING. Captions are burned in with the important words highlighted, and the 16:9 and 9:16 versions are built as separate master comps in the same project.",
      motion:
        "Everything is native After Effects: extruded 3D shapes and text in the Advanced 3D renderer, cameras, lights, masks, Keylight and expressions, with no outside 3D software. The whole project is generated by scripts, from scene timing to captions, then finished by hand. The phone, notifications and feed are drawn from scratch, and the network of glowing lines is an illustration of attention, not brain imaging.",
      sound:
        "A synthetic voice carries the narration over Tunetank's \"Cinematic Ambient\". Two impact sounds mark the big titles, and every other effect, the whooshes, clicks, ticks, buzzes, glitches and risers, is synthesised in code for the film.",
      color:
        "The phone world is deep navy and electric blue with hot orange and cyan for the words that matter. As the film slows down it moves into warm window light and finally a soft sunset over still water, so the calm ending feels different from the noise before it.",
    },
  },
  {
    slug: "sun-vanished",
    title: "What If the Sun Disappeared?",
    subtitle: "Just for 8 minutes.",
    context: "Self-initiated 3D science film",
    date: "2026-12-27",
    categories: ["3D Animation", "Video Essays", "Cinematic Storytelling"],
    format: "16:9",
    duration: 98,
    summary:
      "A 98-second 3D science film that asks what would happen if the Sun vanished for just eight minutes. It follows the last sunlight from the Sun to Earth, then shows a city going dark, a leaf losing its light, a cooling planet, a forest and finally Earth's orbit, all built and rendered in Blender with narration, burned-in captions and an original mix.",
    role: ["Concept and script", "3D scene building", "Animation", "Kinetic typography", "Editing", "Sound design and mix"],
    tools: ["Blender", "Python"],
    credits: [
      "Earth textures, elevation, night lights, stars and Moon: NASA",
      "Cloud map: Solar System Scope, CC BY 4.0",
      "Plants, ground and street furniture: Poly Haven, CC0",
      "Animals: Quaternius, CC0",
      "People: MakeHuman / MPFB, walks from the CMU Graphics Lab Motion Capture Database",
      "Music bed: \"Cinematic Ambient\" by Tunetank; the rest of the score and sound design synthesised in code",
      "Narration: Microsoft neural voice",
      "Rendered in Blender 5.2 (Cycles, titles in EEVEE) at 1920 × 1080, 30 fps",
    ],
    media: media("sun-vanished", "WHAT IF THE SUN DISAPPEARED? in large 3D letters above the curve of Earth at night, with the Sun as a small ring of light", [
      "8 MINUTES 20 SECONDS: streaks of the Sun's last light racing past distance rings towards the planets",
      "A city street gone dark, with people crossing under car headlights and stars showing above the buildings",
      "NO INCOMING SUNLIGHT. A backlit green leaf in close-up as the light starts to fade",
      "A misty forest with deer standing in shafts of sunlight between the trees",
    ]),
    story: {
      overview:
        "What If the Sun Disappeared? is a self-initiated 3D science film. It takes one simple question and walks through what would actually happen, minute by minute, from the Sun's last light to Earth's orbit.",
      challenge:
        "Explain a real piece of physics, that light and gravity both take about 8 minutes 20 seconds to reach us, in under 100 seconds and without it feeling like a lecture. The film also had to stay honest: it is a thought experiment, sizes and distances are not to scale, and cooling is gradual, not instant.",
      concept:
        "Earth wouldn't even know at first. The film plays on that delay: the light is still travelling, so life carries on, and then the last sunlight arrives. From there it moves from the cosmic to the everyday and back out again: a city, a single leaf, the cells inside it, a cooling planet, a forest, and finally the orbit itself, ending on the question \"The light or the warmth?\"",
      edit:
        "Eleven shots are timed to the narration from one timing plan, from the hook through the solar, light, city, leaf, cell, cool, forest, planet and orbit scenes to the final title. Captions are burned in, and small on-screen notes such as \"A thought experiment, not a prediction\" and \"Planet sizes enlarged\" keep the science honest without slowing the story.",
      motion:
        "Every scene is generated by its own Python script in Blender from a shared kit, so lighting, type and timing stay consistent across shots. The city is filled with walking people driven by motion-capture walk cycles, the forest with animals, and the titles are extruded, bevelled 3D type rendered in EEVEE over Cycles plates. Details follow the physics: the Sun's disc dies from the centre outwards, because its edge is about 2.3 light-seconds farther from us than its centre.",
      sound:
        "A calm neural-voice narration carries the film. Under it sit the \"Cinematic Ambient\" music bed, booms and a riser, with the rest of the score and sound design synthesised in Python and mixed in the same script.",
      color:
        "Space is kept deep black with warm amber for the Sun's light and the key words in the titles. The city drops from daylight blue to near darkness with only headlights and windows, while the leaf and forest stay rich green as reminders of what sunlight feeds.",
    },
  },
  {
    slug: "golden-editorial",
    title: "Golden Editorial",
    subtitle: "A dark studio portrait, lit in gold.",
    context: "Self-initiated retouching and relighting study",
    date: "2026-12-26",
    categories: ["Photo Manipulation", "Poster & Print Design"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "A warm editorial portrait built in Photoshop from a dark, low-key studio photograph. The black backdrop becomes a glowing amber studio wall, her hair is backlit with a golden rim and sheen, and the skin is smoothed while its texture is kept.",
    role: ["Art direction", "Retouching", "Relighting", "Colour grading", "Photoshop scripting"],
    tools: ["Photoshop", "Camera Raw", "ExtendScript", "Python"],
    credits: [
      "Original photograph: Kirill Balobanov on Unsplash",
      "Canvas: 2508 × 3135 px, 16-bit layered file in six numbered groups",
    ],
    media: design(
      "golden-editorial",
      {
        width: 2400,
        height: 3000,
        alt: "Golden Editorial portrait: a young woman with long hair looking into the camera, her hair backlit in warm gold against a glowing amber studio backdrop",
      },
      "Golden Editorial: a woman with long backlit hair on a warm amber backdrop",
      [
        "Photo to final edit: the original dark studio photograph beside the finished golden portrait",
        "Detail: her face, with a soft warm key on one side and the shadow side kept open",
        "Detail: the parting and crown, with the golden rim light running along the hair",
        "Detail: the golden rim along her shoulder, with backlit hair falling over it",
      ],
      "jpg",
    ),
    story: {
      overview:
        "Golden Editorial is a personal Photoshop study: a moody studio portrait on black turned into a warm, glowing editorial frame without losing the original mood.",
      challenge:
        "The original is lit by one soft light on a pure black backdrop, so most of the hair and shirt sink into shadow. The aim was to bring in warmth and a sense of backlight, as if a golden lamp sat behind her, while the face, eyes and skin still looked real.",
      concept:
        "One warm source from behind and to the left. It lights the studio wall, wraps around her hair as a golden rim and catches the edge of her shoulder, while a soft warm key keeps the face as the calmest part of the image.",
      edit:
        "The subject is separated from the backdrop, so the wall can be replaced with a warm studio light falloff. The light passes were generated with Python from the photo's own masks and strand directions and then placed in Photoshop as screen layers: hair glow, a golden rim, sheen on the lengths, individual strand highlights, backlit flyaways and a shoulder rim. The skin is smoothed with an edge-aware filter that keeps the fine pore layer, and the hair is smoothed along the strands, never across them. In the final v3 pass the lower hair is brought down: the golden sheen on the lengths is cut back, a curve lowers the exposure of the hair below the shoulders, and a multiply layer tones down one hot strand on the left, so the light stays on the face and the top of the head.",
      motion:
        "The file is built by an ExtendScript into six numbered groups: background, retouch, exposure and key light, golden rim and hair light, colour grade, and finish. The original photo stays at the bottom untouched, with Camera Raw as an editable smart filter above it. Every curve, light pass and grade step is a named layer with its own mask, so each one can be tuned on its own.",
      color:
        "A split-tone curve gives chocolate shadows and amber highlights, with a colour balance layer for an amber bias and a selective colour layer that keeps the skin clean and neutralises blue in the shirt. A gradient map adds a light amber palette, then a soft contrast roll-off, a multiply vignette, fine film grain, a highlight bloom and gentle high-pass sharpening finish it.",
    },
  },
  {
    slug: "codevibe-energy-ident",
    title: "Codevibe Energy Ident",
    subtitle: "A spark of light, condensed into a logo.",
    context: "Logo animation for Codevibe",
    date: "2026-12-26",
    categories: ["Motion Graphics Design", "Brand Films"],
    format: "16:9",
    duration: 10,
    summary:
      "A 10-second logo animation for Codevibe. A single point of light rushes into a hyperspace tunnel, bursts into a ring of living blue plasma and collapses in a flash. Thousands of particles then condense into the Codevibe mark, and a beam of light writes the wordmark beside it. Built in After Effects from a script, with an original sound design.",
    role: ["Concept", "Art direction", "Logo animation", "After Effects scripting", "Sound design"],
    tools: ["After Effects", "ExtendScript", "Python"],
    credits: [
      "Client: Codevibe",
      "Logo: Codevibe's official vector logo, used unaltered in its exact brand colours",
      "Sound: original sound design synthesised in Python, no samples or stock audio",
      "1920 × 1080, 30 fps, 10 seconds",
    ],
    media: media("codevibe-energy-ident", "The final Codevibe lockup: the blue asterisk mark beside the white codevibe wordmark, centred on a deep navy-black background with a soft blue glow", [
      "The rush: streaks of blue, cyan and teal light racing past the camera inside a hyperspace tunnel",
      "The plasma ring: a churning ring of electric blue energy with arcs and sparks, floating in dark space",
      "The condense: the Codevibe asterisk mark forming from a cloud of glowing particles as the plasma dissolves around it",
      "The write-on: the mark in place while a bright beam of light writes the first letters of the codevibe wordmark",
    ]),
    story: {
      overview:
        "The Codevibe Energy Ident is a short logo animation for Codevibe. In ten seconds it turns a single spark into raw energy, then gathers all of that energy into the brand's logo.",
      challenge:
        "A logo ident has seconds to make an impression, and the logo has to stay exactly on brand. The effects could be as wild as they liked, but the mark and wordmark had to land crisp, in their exact colours and proportions, with nothing distorted.",
      concept:
        "Energy becoming order. The film starts with something small and fast, grows into something raw and uncontrolled, then pulls all of that chaos into one clean shape. It suggests a company that takes big, messy energy and turns it into something precise.",
      edit:
        "Four beats in ten seconds: first light, the hyperspace rush, the living plasma ring, then the reveal. A short inhale before the flash sets up the logo, the mark lands first and big at the centre, then it slides into the final lockup as the wordmark is written left to right. The last two seconds hold on the clean logo.",
      motion:
        "Everything is generated from ExtendScript in After Effects. The tunnel is made of real 3D strips with the camera flying inside them, and the plasma ring is built in 3D from layered filaments, threads and dust, with electric arcs riding around it and shock fronts rippling outward. A particle twin of the logo, thousands of points choreographed with expressions, condenses into the asterisk, and each arm of the mark grows out from its centre along its own true axis. One light sweep drives the wordmark matte, the glow and the particles together. The energy and glow sit underneath, and the official logo sits on top, untouched.",
      sound:
        "The original sound design is synthesised in Python and follows the picture beat for beat: a small glass tone for the first light, a hyperspace rush of noise bands opening with speed, a beating low hum with soft crackle for the plasma, and an inhale before the reveal. The logo lands on a warm brand chord of open fifths in D major, with a shimmer of light as the wordmark is written.",
      color:
        "Graded to the brand: shadows stay pure black, mid-tones sit in Codevibe blue and highlights lift to cyan, with only small touches of teal in the tunnel. Because the whole film lives in the logo's own blues, the final lockup feels like where all that energy was always heading.",
    },
  },
  {
    slug: "love-kinetic-type",
    title: "Love",
    subtitle: "Four bounces, four letters, one word filled with light.",
    context: "Self-initiated kinetic typography piece",
    date: "2026-12-26",
    categories: ["Kinetic Typography", "Motion Graphics Design", "Social Media Videos"],
    format: "9:16",
    duration: 8,
    summary:
      "An 8-second vertical kinetic type piece. LOVE draws itself in thin outlines, then a glowing ball flies in from in front of the camera, swings round and bounces once on each letter. Every landing fills that letter with solid white light until the whole word glows. Built in After Effects from a script, with an original sound design generated from the ball's own path.",
    role: ["Concept", "Letterform design", "Animation", "After Effects scripting", "Sound design"],
    tools: ["After Effects", "ExtendScript", "Python"],
    credits: [
      "Letterforms: drawn as custom geometry for this piece, no typeface",
      "Sound: original sound design synthesised in Python from the animation's own motion, no samples or stock audio",
      "1080 × 1920, 30 fps, 8 seconds",
    ],
    media: media("love-kinetic-type", "LOVE in solid glowing white letters, the O a perfect circle and the V notched into the top, centred on black", [
      "Path plan: the ball's flight drawn as a chain of gold circles, sweeping in large from the lower right, looping up the left side and hopping across the outlined L, O, V and E before curling away",
      "The draw-on: LOVE half-built in thin white outlines, each letter tracing out from a single point",
      "First bounce: the L filled solid white while the ball springs up off it, trailing a thin ribbon of light",
      "Second bounce: the ball lands on top of the O and a liquid wave of white spreads down through the letter",
    ]),
    story: {
      overview:
        "Love is a short, self-initiated kinetic type piece: one word, one ball and eight seconds. It is made for a phone screen and built to feel more like a small physical event than a title animation.",
      challenge:
        "With only a word, a ball and a black background, there is nothing to hide behind. The motion itself had to carry the whole piece, so the flight, the timing of each bounce and the way the light fills the letters all had to feel physically right.",
      concept:
        "Love fills you up one moment at a time. The word starts empty, just thin outlines, and each touch of the ball fills one more letter with light, so the word only becomes whole once every letter has been touched.",
      edit:
        "The ball's path is planned in Python first: where it enters, how it loops and the exact spot it lands on each letter, including dropping into the notch of the V. Those key points are written straight into After Effects, so the four landings fall at fixed beats between about 3.4 and 5.2 seconds. The camera starts slightly off to one side and eases round to a dead-centre front view as the word completes.",
      motion:
        "Everything is built from ExtendScript, with no plug-ins or templates. The letters are drawn as custom shapes. Each outline traces out from one point in both directions, and each landing triggers a small spring in the letter, a burst of sparks and a liquid wavefront that fills the letter outward from the point of contact. The ball moves in 3D with ballistic easing and trails tapered ribbons that sample its own past path, plus a fine dust of stardust. A brighter rim on each outline shows only where the ball passes nearby. Real motion blur and a layered optical bloom finish the image.",
      sound:
        "The original sound design is generated in Python from the animation's own data. A whoosh follows the ball's speed, depth and position across the stereo field. The outlines draw on with a fine glassy shimmer, one voice per letter. Each landing plays the next note of a rising D major arpeggio (D, F sharp, A and the D above) as a soft sub thump, a felt-and-glass bell and a liquid fill, while a warm pad adds a chord tone for every filled letter. A riser leads into the final bloom, all inside a long, dark reverb.",
      color:
        "Pure white on black. The light carries everything: outlines stay thin and dim, the ball and its trails glow, and each filled letter blooms brighter until the finished word shines against the dark.",
    },
  },
  {
    slug: "why-cant-you-forget-someone",
    title: "Why Can't You Forget Someone?",
    subtitle: "The psychology of missing someone who is no longer yours.",
    context: "Self-initiated motion design film",
    date: "2026-12-26",
    categories: ["Motion Graphics Design", "3D Animation", "Social Media Videos"],
    format: "16:9",
    duration: 77,
    summary:
      "A 77-second reflective explainer on why some people stay on your mind long after they've gone. Glowing contour-line heads, threads of light between two people, an empty chair, a tunnel of memory fragments and a lone figure on a road carry the story from the first jolt of a reminder to letting go. Built entirely in code with HyperFrames, Three.js and GSAP, with narration, captions and an original piano and strings score.",
    role: ["Concept and script", "Art direction", "3D motion design", "Typography", "Captions", "Music and sound design"],
    tools: ["HyperFrames", "Three.js", "GSAP", "Node.js"],
    credits: [
      "Narration: synthetic voice (Microsoft Edge \"Ava\")",
      "Music: original score composed in code. Piano: Salamander Grand Piano by Alexander Holm (CC BY 3.0). Violin and cello: tonejs-instruments samples",
      "Sound effects and all artwork made in code for this film. No stock footage, photos, templates or outside 3D software",
      "Type: Sofia Sans and Sofia Sans Semi Condensed (SIL OFL)",
      "1920 × 1080, 30 fps, captioned. Also composed separately as a 9:16 reel",
    ],
    media: media("why-cant-you-forget-someone", "Cover: THE PSYCHOLOGY OF MISSING SOMEONE. in white and gold type beside a glowing teal contour-line head, with gold threads of light and small memory cards streaming into it on a dark navy background", [
      "FAMILIAR ROUTINES.: two contour-line heads, one teal and one gold, facing each other and joined by hundreds of threads of light",
      "YOU MISS THE PERSON.: an empty wooden chair under a single spotlight inside a gold-framed screen",
      "YOU CAN REMEMBER.: the words floating at the mouth of a spiralling tunnel made of teal, violet and gold memory fragments",
      "YOU CAN MISS SOMEONE…: a lone figure standing at the end of a glowing grid road under a warm, hazy sky",
    ]),
    story: {
      overview:
        "Why Can't You Forget Someone? is a self-initiated short about a feeling almost everyone knows: being fine, until one small thing brings a person back. It explains gently why that happens, then turns towards moving on without having to forget.",
      challenge:
        "The subject is tender, so the film needed warmth without melodrama and psychology without overclaiming. The narration talks about the mind learning someone's presence and routines, and says memories don't simply disappear when a relationship changes, rather than pointing to one brain chemical or circuit. It also had to work as a calm LinkedIn film and a fast Instagram reel.",
      concept:
        "Two figures tell the story. A contour-line head lights up when a memory arrives, and a second head joined to it by threads of light shows how closely we learn another person. What's missing is shown as objects: an empty chair for the person, a speech bubble for the little jokes, a calendar for the future you imagined. At the end, the threads give way to a single figure standing on the road ahead.",
      edit:
        "Seven scenes in 77 seconds, all timed from the narration: the hook, the trigger (one song, one place), how the mind learns a person, the things you miss, the turn, acceptance and the question. Words build in 3D and shatter as each idea passes, and the captions highlight key words. It ends by asking what hurts more, the person or the memories, and invites the viewer to answer in the comments.",
      motion:
        "Every shape, letter and particle is made in code. HyperFrames composes each scene in HTML with GSAP timing, and Three.js runs inside its WebGL canvas for the depth, camera moves, light and lens. A shared kit builds the 3D letters that form and break apart, the contour-line figures, the particle pathways and the memory fragments. The landscape and vertical versions are composed separately rather than cropped from one another.",
      sound:
        "The original score is composed in code and played on recorded instruments, a grand piano with violin and cello, so it feels human rather than synthetic. It reads the same cues as the picture, so musical moments land with the words, and the narration sits clearly on top of the music and effects.",
      color:
        "Deep navy throughout, with teal for the mind and the present and warm gold for memories and the other person. Violet threads link the two. In the final scenes the palette warms into a hazy amber sky, so the film ends in light instead of dark.",
    },
  },
  {
    slug: "procrastination",
    title: "Procrastination",
    subtitle: "Your brain is tricking you into putting it off.",
    context: "Self-initiated motion design film",
    date: "2026-12-26",
    categories: ["Motion Graphics Design", "3D Animation", "Social Media Videos"],
    format: "16:9",
    duration: 75,
    summary:
      "A 75-second 3D explainer on why we put things off. A blank page sits at the centre of every scene while phones, clocks, LATER loops and a glowing escape door pull attention away, then the film turns to three small steps for getting started. Every object is a native shape or text layer, extruded and lit in After Effects' Advanced 3D renderer, with narration, burned-in captions and a 9:16 cut.",
    role: ["Concept and script", "Art direction", "3D motion design", "Typography", "Captions", "Sound edit and mix"],
    tools: ["After Effects", "ExtendScript", "Node.js", "Python"],
    credits: [
      "Narration: synthetic voice, generated locally",
      "Music: \"Cinematic\" by atlasaudio and \"Cinematic\" by the_mountain (Pixabay), edited to picture",
      "Sound effects: two impact samples by dariocoiro and lordsonny (Pixabay); all other sounds synthesised for the film",
      "Type: Satoshi (Indian Type Foundry)",
      "1920 × 1080, 30 fps, captioned, mixed to -14 LUFS. Also delivered as a 9:16 reel",
    ],
    media: media("procrastination", "Cover: WHY AREN'T YOU STARTING? in white and red 3D type beside a blank white page in front of a yellow clock, with notification cards floating around it on a dark navy background", [
      "The excuse loop: I'LL START TOMORROW at the centre of spinning rings of the word LATER in red, yellow and white, with a phone and a play button caught in the orbit",
      "The two roads: inside a violet head outline, a glowing yellow escape door and a thin grey path to a checked task, under the words STRESS, BOREDOM, UNCERTAINTY and FEAR OF GETTING IT WRONG",
      "The cost: DELAY → MORE PRESSURE in red and white 3D type over a red clock, the blank page and a swarm of task cards closing in",
      "The way out: 01 — START SMALL. beside the page on a glowing platform, with three blue steps rising from one small cyan block",
    ]),
    story: {
      overview:
        "Procrastination is a self-initiated short explainer. It takes something everyone does and shows it as a little 3D world: a blank page you should be working on, and everything else in the room competing to pull you away from it.",
      challenge:
        "Explain the psychology in 75 seconds without overclaiming, and make it work as both a LinkedIn film and an Instagram reel. The narration says procrastination is sometimes about feelings rather than the task, and that a small first step can help, not that it always will. The head and its two roads are labelled on screen as a visual metaphor, not a brain scan.",
      concept:
        "The blank page is the main character. It appears in every scene: ticking against a deadline clock, ignored for a phone and one more video, trapped inside a ring of LATERs, and finally resting on a platform as the first small step. The colours carry the meaning: crimson for pressure and avoidance, amber for urgency and easy relief, violet for what happens in your head, and cyan for awareness and action.",
      edit:
        "The film moves in three acts. First the excuses pile up fast, cut to the narration. Then it slows down to explain that we avoid the feeling, not the task, and that avoidance only buys temporary relief. Finally the colour flips from navy to teal for three numbered steps: start small, remove one distraction, work for five minutes. It ends on START BEFORE YOU FEEL READY and a question to the viewer: what are you putting off right now? The captions follow the voice word by word and light up key words in their colour.",
      motion:
        "Everything is built from ExtendScript into a layered After Effects project with no footage, photos, imported 3D models or Cinema 4D. Each scene has a 3D comp with its own objects, lights and camera, and a second comp that adds sky, glow, particles and blur around it. Painted light rooms light and shade the objects. Advanced 3D has no motion blur or lens blur, so motion blur is added in the final comp and depth of field is faked with blurred bokeh layers.",
      sound:
        "Two cinematic tracks are edited to the picture. A tense cue in F sharp minor runs under the excuses and is cut dead as everything collapses. A hopeful track in its relative major takes over for the solution, timed so its fullest moment lands as the word START comes back together. Two impact samples and effects synthesised for the film are tied to the picture, and the narration is equalised and de-essed, then mixed to -14 LUFS.",
      color:
        "The first two acts sit on deep navy so the crimson, amber and violet type and objects stand out. The solution moves to a deep teal with cyan highlights, so the change in mood is felt before it is explained. The blank page stays a soft warm white throughout.",
    },
  },
  {
    slug: "echo-tunnel",
    title: "Echo",
    subtitle: "One word, repeated until it becomes a tunnel.",
    context: "Self-initiated typographic artwork",
    date: "2026-12-24",
    categories: ["Poster & Print Design"],
    kind: "design",
    format: "9:16",
    duration: 0,
    summary:
      "A vertical 3D typographic poster: the word ECHO lines all four walls of a tunnel, ring after ring, each ring turned slightly further than the last so the walls twist into a vortex and fade into black. Built and rendered in Blender, entirely from a Python script.",
    role: ["Art direction", "Typography", "3D modelling", "Shading", "Blender scripting"],
    tools: ["Blender", "Python"],
    credits: [
      "Canvas: 2160 × 3840 px, 9:16",
      "Letterforms: outlines from the Poppins ExtraBold typeface",
      "Rendered in Blender Cycles. No stock imagery",
    ],
    media: design(
      "echo-tunnel",
      {
        width: 1620,
        height: 2880,
        alt: "Echo: a tunnel seen straight down its length, its four walls covered in repeating white ECHO lettering that twists into a spiral and fades into a black centre",
      },
      "Echo: white ECHO lettering lining a twisting tunnel that fades into black",
      [
        "Process board: the tunnel built up in four stages, one ring of letters, ten rings, sixty rings fading with depth, and the final version with each ring turned 4.5 degrees, above a close-up of the raised letters on the floor",
        "Detail: the centre of the tunnel, rows of letters twisting into a black vortex",
        "Detail: the lower left corner, rows of O and sideways H letters on the wall meeting ECHO on the floor",
        "Detail: the upper right corner, large mirrored E and C letters on the ceiling above a wall of Os and sideways Hs",
      ],
      "jpg",
    ),
    story: {
      overview:
        "Echo is a self-initiated typographic poster. A single word repeats down the walls of a tunnel until it stops being a word and becomes a space you look into, like a sound bouncing away into the distance.",
      challenge:
        "Hundreds of copies of one word can easily turn into noise. The image needed one clear focal point, and ECHO still had to read instantly at the front of the frame, in a tall format made for a phone screen.",
      concept:
        "The idea is the word acting out its own meaning. Each ring of letters is a repeat of the one before, a little further away, a little dimmer and turned a little further round, so the word seems to travel away from you and fade, the way an echo does.",
      edit:
        "The letters are traced from Poppins ExtraBold and set out evenly along each wall of a tall rectangular tunnel shaped to the 9:16 frame. Sixty rings run back from the camera, and each one turns 4.5 degrees more than the last, which bends the straight corridor into a spiral. The camera is tilted 2 degrees so the frame doesn't feel too perfectly mechanical.",
      motion:
        "A Python script builds the whole scene in Blender: it extrudes each letter into a raised plate, sets the word along all four walls and repeats it ring by ring down the tunnel. There are no lights at all. Every surface glows by itself, and its brightness is worked out in the shader from its distance to the camera.",
      color:
        "Strictly black and white. The shader fades each ring smoothly from white at the front to black in the distance, so the tunnel's depth comes from brightness alone. The letter edges glow at only 5% brightness, just enough to give the type a thin, readable thickness, and the background is near-black.",
    },
  },
  {
    slug: "create-exploded-type",
    title: "Create",
    subtitle: "One word, pulled apart into six floating plates.",
    context: "Self-initiated typographic artwork",
    date: "2026-12-24",
    categories: ["Poster & Print Design"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "A 3D typographic poster: the word CREATE split into its six letters, each one a thin white plate stacked in depth and seen from a low angle, so every letter throws its shadow onto the one below. Built and rendered in Blender, entirely from a Python script.",
    role: ["Art direction", "Typography", "3D modelling", "Lighting", "Blender scripting"],
    tools: ["Blender", "Python"],
    credits: [
      "Canvas: 3200 × 4000 px at 300 dpi, rendered with a transparent background",
      "Letterforms: outlines from the Arial Black typeface",
      "Rendered in Blender Cycles. No stock imagery",
    ],
    media: design(
      "create-exploded-type",
      {
        width: 2400,
        height: 3000,
        alt: "Create: the letters C, R, E, A, T and E stacked from top to bottom as thin white plates seen from a low angle on black, each letter casting a soft grey shadow onto the one below it",
      },
      "Create: the word CREATE as six thin white letter plates stacked in depth on black",
      [
        "Process board: three versions side by side, sliced letter blocks, thicker stacked plates and the final thinner plates, above a close-up of the bevelled plate edges and the shadows falling between letters",
        "Detail: the C and R, the curve of the C casting its shadow across the R",
        "Detail: the E and A, the triangular counter of the A cut through the plate with a shadow across it",
        "Detail: the T and the final E, long white strokes edged in charcoal with soft shadows across them",
      ],
      "jpg",
    ),
    story: {
      overview:
        "Create is a self-initiated typographic poster. The word is taken apart letter by letter and stacked in space, so you read it from top to bottom through layers of light and shadow.",
      challenge:
        "Pulling a word apart usually makes it harder to read. The letters had to separate far enough to feel three-dimensional, and still read as CREATE at a glance from across a room.",
      concept:
        "Each letter becomes a flat plate floating above the next, like sheets lifted off a stack of paper. Seen from a low, side-on angle, the plates stretch into long, sharp shapes, and the gaps between them fill with shadow.",
      edit:
        "It took three versions. The first sliced my own drawn letters into horizontal bands and scattered the blocks, which looked sculptural but no longer read as a word. The second traced Arial Black outlines and stacked whole letters as plates. The final version cuts the plates to under half that thickness and narrows the light so the shadows are crisper.",
      motion:
        "A Python script builds the whole scene in Blender: it turns each outline into a thin plate with a small bevel, gives the top faces a white material and the edges a charcoal one, and stacks the six plates at equal steps. An orthographic camera looks across them at 15 degrees, and the script frames it automatically so the word fills the 4:5 poster.",
      color:
        "Strictly black and white. A single sun lights the plates, a little soft so each letter casts a blurred grey shadow onto the next, with just enough fill light to keep the shadows from going black. The render has a transparent background, and the poster sets it on near-black.",
    },
  },
  {
    slug: "smma-youtube-intro",
    title: "SMMA YouTube Intro",
    subtitle: "A plain talking head, rebuilt as a 33-second hook.",
    context: "YouTube intro edit on supplied talking-head footage",
    date: "2026-12-22",
    categories: ["Motion Graphics Design", "Kinetic Typography", "Social Media Videos"],
    format: "16:9",
    duration: 33,
    summary:
      "A 33-second motion-graphics intro for a long-form YouTube video about growing a social media marketing agency. One locked-off talking-head shot becomes a fast, layered hook: the speaker is cut out of his room so big type can sit behind him, revenue cards and counters animate on his words, and he multiplies into a crowd on MILLIONS. Delivered as the intro and as the full 14-minute video with the new intro cut in.",
    role: ["Editing", "Motion design", "Kinetic typography", "Rotoscoping", "Sound design and mix"],
    tools: ["HyperFrames", "GSAP", "FFmpeg", "Node.js"],
    credits: [
      "Talking-head footage and voice: supplied raw footage, not filmed by me",
      "Music bed: original, synthesised for this edit",
      "Sound effects: Pixabay (Pixabay Content License)",
      "1920 × 1080, 30 fps. Also delivered as the full 14:08 video with the new intro",
    ],
    media: media("smma-youtube-intro", "I MADE OVER $3M+ with SMMA: huge white type behind a man at a podcast microphone, his head breaking through the letters, on a dark blue background", [
      "Raw footage to final edit: the original bright room shot beside the finished frame, where the speaker is cut out and $3M+ sits behind him",
      "MILLIONS with your agency: the speaker in front of four blue-tinted copies of himself",
      "GROWING MY OWN AGENCY: an animated revenue card reading $150K per month with a rising curve, beside the speaker in a rounded window",
      "IMPOSSIBLE to FAIL: giant type behind the speaker's head, with FAIL struck through in red",
    ]),
    story: {
      overview:
        "This is a motion-graphics intro for a long-form YouTube video on building a social media marketing agency. The goal was to turn the first 33 seconds of a single-camera talking head into a hook that holds viewers past the opening.",
      challenge:
        "The raw shot is one static frame of a man at a microphone in a bright room, for the whole intro. Every number and promise he says had to become something to look at, without covering his face or fighting his delivery, and the new intro had to drop back into the original 14-minute video seamlessly.",
      concept:
        "Make his claims physical. The room darkens into a deep blue and red set so the type can glow, and the graphics live in the same space as him: $3M+ and IMPOSSIBLE sit behind his head, the revenue card and the seven-step chart slide in beside a framed window of him, and the word MILLIONS literally multiplies him.",
      edit:
        "Every graphic is timed to his words from a word-level transcript, so a number lands as he says it. The beats run from the $3M+ claim and the time promise, through the $0 to $150K a month growth story and the start, scale and sustain path, to a seven-figure counter, the seven steps, and the three pillars of mindset, marketing and life setup, ending on IMPOSSIBLE to FAIL. The speaker moves between full frame and a rounded window so the layout changes without a cut.",
      motion:
        "Built as an HTML composition in HyperFrames and animated with GSAP. The speaker is separated from his room with a machine-learning person matte, refined with a guided filter, and the microphone arm is masked by hand so it stays in front of the type. The cutout gives three layers, graphics behind him, him, and graphics in front, plus four copies of him for the clone moment. Odometer-style digit rolls, a drawing revenue curve, a countdown dial and a perspective grid floor carry the numbers.",
      sound:
        "His voice is left at its original level. Under it sits an original synthesised music bed, ducked by the voice with a sidechain compressor, and a sparse layer of whooshes, pops, pings and bass hits on the graphic beats.",
      color:
        "The bright room is pulled down to a dark navy set lit by electric blue #2F7DFF and a touch of red #FF2D4A, echoing the blue and red lamps already in his shot. Type is white with a cool chrome sheen, so the numbers read instantly against the dark ground.",
    },
  },
  {
    slug: "the-phantom-vibration",
    title: "The Phantom Vibration",
    subtitle: "Your phone didn't buzz. Your brain did.",
    context: "Self-initiated motion design film",
    date: "2026-12-24",
    categories: ["Motion Graphics Design", "Video Essays", "Social Media Videos"],
    format: "16:9",
    duration: 55,
    summary:
      "A 55-second explainer about the buzz you feel when your phone never vibrated. It opens on the feeling, asks the viewer how often it happens to them, then follows the signal through the skin and into the brain to show how expectation can turn an ordinary sensation into a familiar alert. Built entirely in After Effects, with burned-in captions, narration and an original score, and cut for both 16:9 and 9:16.",
    role: ["Concept and script", "Art direction", "Illustration", "Motion design", "Captions", "Music and sound design"],
    tools: ["After Effects", "ExtendScript", "Node.js"],
    credits: [
      "Narration: synthetic voice (Microsoft neural voice)",
      "Music and sound effects: original score generated from code, no samples or loops",
      "Footage: two Mixkit stock clips (Mixkit Stock Video Free License)",
      "Science: Rothberg et al. (2010, BMJ), Deb (2015, systematic review), Kruger & Djerf (2017). The brain, skin and layer diagrams are illustrations, not scans",
      "Type: Clash Display, Satoshi and JetBrains Mono",
      "1920 × 1080, 30 fps, captioned, mixed to -14 LUFS. Also delivered as a 9:16 reel",
    ],
    media: media("the-phantom-vibration", "Title card: PHANTOM in white over VIBRATION in grainy orange, inside a glowing cyan ring on a deep violet background", [
      "The question: CHOOSE YOUR ANSWER above three cards, A once in a while, B several times a day and C almost every day, with A selected",
      "THE SENSATION WAS REAL: a cross-section of skin with one receptor lit orange and a nerve running up to a glowing particle brain",
      "YOUR BRAIN PREDICTS: three tilted glass layers labelled expectation, sensory input and perception, with orange and cyan lines meeting in the bottom layer",
      "YOUR BRAIN DOESN'T JUST RECEIVE INFORMATION: a cyan-outlined head in profile with notification icons orbiting it",
    ]),
    story: {
      overview:
        "The Phantom Vibration is a self-initiated short about a feeling almost everyone with a phone knows: the buzz in your pocket that turns out to be nothing. It explains why it happens without overstating the science.",
      challenge:
        "Explain a perception effect in under a minute, keep it engaging enough to work as a social post, and stay honest. Researchers have linked phantom vibrations with smartphone dependence, attention and expectation, but the exact mechanism is still being studied. So the narration says the brain can and may, never that it does. It makes no claims about addiction or a single responsible brain area, and the brain scenes carry an on-screen “illustration, not a brain scan” label.",
      concept:
        "Start with the feeling, not the fact. A person at a desk feels a buzz, checks the phone and finds nothing. The film then asks the viewer how often that happens to them, shows the phone was never vibrating, and only then names the effect. The answer comes back at the end as a comment prompt: how often does your phone ghost you?",
      edit:
        "Seven beats over 55 seconds: the experience, the question, the mystery, the reveal, the explanation, the bigger message and the call to action. The A, B, C quiz runs on a countdown so the viewer actually answers. The pace slows for the title and the three-layer explanation, and captions follow the narration phrase by phrase with key words coloured by meaning.",
      motion:
        "Everything is drawn and animated in After Effects, built from a script with no templates or plug-ins. The skin is a layered cross-section with several kinds of receptor and a nerve that carries the signal to a brain made of flowing particle lines. Expectation and sensory input stream into it from opposite sides, then three glass layers in 3D space show prediction, input and perception combining. Two stock clips, real hands on a dark phone and a commuter checking his screen, ground the opening and the bigger message, and his profile becomes the silhouette that the notifications orbit.",
      sound:
        "The original score is synthesised from scratch as low E minor drones. One low vibration sound is the motif, and it is only ever heard with the orange 'phantom' picture, never with the real phone, so the audio tells the same story as the colour. Clicks, blips, whooshes and glitches are tied to the picture.",
      color:
        "Colour carries the meaning for the whole film: cyan #00E5FF is what the skin really reports, orange #FF6B35 is what the brain expects (the phantom), and purple #7846E8 is the brain itself. Everything sits on near-black #080A12 and deep violet, so the three signals are always readable.",
    },
  },
  {
    slug: "karna-the-man-the-world-never-understood",
    title: "Karna",
    subtitle: "The man the world never understood.",
    context: "Self-initiated animated story film",
    date: "2026-12-23",
    categories: ["Cinematic Storytelling", "Motion Graphics Design", "Social Media Videos"],
    format: "16:9",
    duration: 60,
    summary:
      "A 60-second animated retelling of Karna from the Mahabharata: abandoned at birth, judged for where he came from, crowned by Duryodhana, and loyal to him even after learning he was the eldest Pandava. Original characters drawn in the profile style of Indian miniature painting, staged in depth in After Effects, with narration, captions and an original raga-based score. Delivered in 16:9 and 9:16.",
    role: ["Concept and script", "Art direction", "Character design", "Illustration", "Animation", "Captions", "Music and sound design"],
    tools: ["After Effects", "ExtendScript", "Node.js"],
    credits: [
      "Narration: synthetic voice (Microsoft neural voice)",
      "Music and sound effects: original score synthesised from code, no samples or loops",
      "Story follows the traditional account of the Mahabharata. The opening battlefield and the two paths are symbolic images, and the film quotes no scripture",
      "Type: Cinzel Decorative, Cormorant Garamond and Poppins",
      "1920 × 1080, 30 fps, captioned. Also delivered as a 9:16 reel",
    ],
    media: media("karna-the-man-the-world-never-understood", "WOULD YOU BETRAY THE ONE WHO BELIEVED IN YOU? in gold beside Karna, seen from behind in a crimson cape, facing an army at sunset", [
      "BORN WITH GREATNESS: the infant Karna asleep in a woven basket on the river, wearing his golden armour and earrings",
      "Karna with his bow in a golden arena, framed by light, watched by a row of silhouetted figures",
      "ONE UNBREAKABLE BOND: Duryodhana crowning Karna king of Anga, the two in profile under a glowing golden mandala",
      "LOYALTY: Karna between two paths on a dusk battlefield, the Pandavas on one side and Duryodhana on the other",
    ]),
    story: {
      overview:
        "Karna is a self-initiated short that retells one of the most debated lives in the Mahabharata in a single minute, and ends by handing the question to the viewer.",
      challenge:
        "Tell a story that spans a whole life in 60 seconds without losing its weight, stay faithful to the traditional account, and build every character, place and sky from scratch with no stock artwork, so the faces hold up in close-up and stay consistent from the river to the battlefield.",
      concept:
        "The film opens on the question, Would you betray the one who believed in you?, then answers it with his life: born with greatness, raised without royal recognition, judged for his birth, accepted by one person. When Kunti reveals the truth, the screen splits into two paths, identity on one side and loyalty on the other, and it closes on Loyalty or dharma? What would you have chosen?",
      edit:
        "Seven beats timed to the narration: the question, the river, the arena, the crowning, the revelation, the choice and the close. Gold title cards carry the key words of each beat, and the captions follow the narration phrase by phrase with names picked out in gold. The film ends on black with one line, so the question is left with the audience.",
      motion:
        "Every figure is original art drawn in the strict-profile tradition of Indian miniature painting, with painted volume, embossed metal and rim light. One head drawing is shared across portraits and full figures, so Karna's face is the same in every scene. Each element is a separate transparent layer, staged in depth in After Effects with light rays, haze and a glowing mandala for the crowning. After the meeting with Kunti he wears plain bronze, because he has given away his divine armour and earrings.",
      sound:
        "The original score is synthesised from scratch with Sa on D. The dark flat second of raga Bhairav carries the question and the rejection, warm open notes carry the river and the crown, and both come together at the end.",
      color:
        "Sunset gold and crimson for Karna's world, cool blue dusk for the meeting where Kunti tells him the truth, and painted skies lit from a low sun. The type is set in carved gold so it sits inside the picture like an inscription.",
    },
  },
  {
    slug: "the-stroop-effect",
    title: "The Stroop Effect",
    subtitle: "Your brain just failed a simple test.",
    context: "Self-initiated motion design film",
    date: "2026-12-22",
    categories: ["Motion Graphics Design", "Kinetic Typography", "Social Media Videos"],
    format: "16:9",
    duration: 45,
    summary:
      "A 45-second interactive explainer that makes the viewer take the Stroop test before explaining it. Four colour words flash in the wrong ink, then a brain, two pathways and a speed gauge show why reading gets in the way of naming a colour. Built entirely in After Effects, with burned-in captions, narration and an original score, and cut for both 16:9 and 9:16.",
    role: ["Concept and script", "Art direction", "Typography", "Motion design", "Captions", "Music and sound design"],
    tools: ["After Effects", "ExtendScript", "Node.js"],
    credits: [
      "Narration: synthetic voice (Microsoft neural voice)",
      "Music and sound effects: original score generated from code, no samples or loops",
      "Science: Stroop (1935), MacLeod (1991). The brain, pathways and gauge are illustrations, not measurements",
      "Type: Anton and Satoshi",
      "1920 × 1080, 30 fps, captioned, mixed to -14 LUFS. Also delivered as a 9:16 reel",
    ],
    media: media("the-stroop-effect", "Cover: YOUR BRAIN JUST FAILED A SIMPLE TEST. in white and yellow condensed type with a red and cyan offset, on a dotted violet background", [
      "The quiz: NAME THE COLOUR. NOT THE WORD. above the word GREEN printed in red ink",
      "READING VS COLOUR: a maze-like brain split between a cyan reading side full of letters and a red colour side full of dots",
      "The conflict: the word RED beside a blue circle, with a yellow not-equal sign between them",
      "The answers revealed one by one: RED, BLUE, GREEN and YELLOW beside the inks they were shown in, with the score at 3 of 4",
    ]),
    story: {
      overview:
        "The Stroop Effect is a self-initiated short about one of the oldest experiments in psychology. Instead of describing the test, it runs it on the viewer first and explains it afterwards.",
      challenge:
        "Make a psychology finding feel like a game in under a minute, and work as both a landscape film and a vertical reel. The science also had to stay honest: the narration says reading can interfere and can slow a response, not that it always does, and the brain diagram is presented as an illustration, not a scan.",
      concept:
        "You are the experiment. The film opens with a challenge, CAN YOU BEAT YOUR BRAIN?, then flashes RED, BLUE, GREEN and YELLOW, each in the wrong colour, and asks you to say the ink. Only after you have felt the hesitation does it name what happened, and it ends by revealing the answers and asking you to comment your score.",
      edit:
        "Five beats over 45 seconds: the hook, the four-card quiz, the explanation, the reveal and the call to action. The quiz cards are held just long enough to read, with progress dots below them, so the pace is the test. Captions follow the narration phrase by phrase and highlight the key word in the colour it talks about.",
      motion:
        "Everything is drawn and animated in After Effects, built from a script with no templates or plug-ins. The eye's iris is split into the four quiz colours, the brain is a single maze-like line with letters streaming in on the reading side and coloured dots on the colour side, and the two sides clash in a glitching VS. A WORD versus COLOUR split screen, a not-equal sign and a slow-to-fast response gauge carry the explanation, and every quiz ink was checked in the finished video.",
      sound:
        "The original score is synthesised from scratch at 120 bpm in E minor. It has two pulses, one for reading on the beat and one for colour off the beat, that only lock together at the end, with neural blips, whooshes and glitches tied to the picture.",
      color:
        "Four pure inks do all the work: blue #1F6BFF, yellow #FFDD00, red #FF1F33 and green #12D155. They sit on deep violet and near-black, so nothing else competes with them. The hook and outro type uses a red and cyan offset for a slightly broken, glitchy feel.",
    },
  },
  {
    slug: "to-be-with-you",
    title: "To Be With You",
    subtitle: "Eleven letters, inflated in light.",
    context: "Self-initiated typographic artwork",
    date: "2026-12-22",
    categories: ["Poster & Print Design"],
    kind: "design",
    format: "4:3",
    duration: 0,
    summary:
      "A 3D-look typographic artwork built in Photoshop: TO BE / WITH YOU in soft, glossy, inflated letters that lean into each other on pure black, each one lit with its own studio light passes and coloured by an editable gradient map.",
    role: ["Art direction", "Lettering", "Lighting & shading", "Colour", "Photoshop scripting"],
    tools: ["Photoshop", "ExtendScript", "Node.js"],
    credits: [
      "Canvas: 4000 × 3000 px, 11 letters, 8 layers each",
      "Every letter drawn as a path. No stock imagery or 3D software",
    ],
    media: design(
      "to-be-with-you",
      {
        width: 2400,
        height: 1800,
        alt: "To Be With You: the words TO BE on the top line and WITH YOU below in glossy, inflated balloon-like letters in pink, orange, yellow, teal, blue and purple gradients, overlapping each other on a black background",
      },
      "To Be With You: glossy inflated letters in bright gradients on black",
      [
        "Process board: the O from TO shown through its six light passes, gradient flow, form shading, soft key light, colour bounce, contact shadows and highlights, then the finished gradient-mapped letter",
        "Detail: the B and E of BE, an orange-to-red B tucked over a yellow stem beside a teal-to-blue E",
        "Detail: the W, I and T of WITH, purple, pink, teal and orange tubes leaning into each other",
        "Detail: the YOU, a teal Y, a purple-pink O and a yellow-to-orange U",
      ],
      "jpg",
    ),
    story: {
      overview:
        "To Be With You is a self-initiated typographic piece: one short phrase set as soft, glossy, inflated letters that crowd together and overlap, like balloons pressed into a frame.",
      challenge:
        "The look is usually made in 3D software. Here it had to be built as a layered Photoshop file instead, so every letter stays editable: its shape, its lighting and above all its colours, without re-rendering anything.",
      concept:
        "The letters lean on each other the way the words do. TO BE sits large and heavy on the top line, WITH YOU is tighter below, and the shapes touch and tuck behind one another so the phrase reads as one warm cluster rather than a line of type.",
      edit:
        "Each letter is drawn as a centre line and swept into a rounded tube: thicker strokes for TO BE, thinner for WITH YOU. The stacking order is set by hand so some letters pass in front and some behind, and each outline is traced into a smooth vector silhouette that clips its own lighting.",
      motion:
        "A script builds the master file. Each of the 11 letter groups holds the same eight layers: the vector silhouette, a gradient flow map, the editable colour gradient map, form shading on multiply, a soft key light, a colour bounce and studio highlights on screen, and contact shadows with ambient occlusion on multiply, plus a soft drop shadow. The light passes are rendered from each letter's own depth, so the shading follows the shape of the tube.",
      color:
        "Every letter has its own four or five stop gradient, from pink and coral to teal, sky blue and violet, so neighbouring letters always contrast. Because colour is a gradient map over neutral lighting, any letter can be recoloured in seconds. A finishing group adds vibrance and a contrast curve over the pure black background.",
    },
  },
  {
    slug: "the-art-of-being-here",
    title: "The Art of Being Here",
    subtitle: "Don't wait to experience your life.",
    context: "Self-initiated motion design film",
    date: "2026-12-22",
    categories: ["Cinematic Storytelling", "Motion Graphics Design", "Kinetic Typography"],
    format: "16:9",
    duration: 73,
    summary:
      "A 73-second reflective film about how much of life we spend waiting for it to begin. Stock footage, editorial type and fine gold line drawings are woven into one warm, quiet piece: a woman at a window, a city in a hurry, the word NOW with a forest inside its O, and a sun that a drawn circle turns into a real one. Edited, designed and graded in After Effects, with narration, subtitles and an original piano and string score.",
    role: ["Concept and script", "Editing", "Art direction", "Motion design", "Kinetic typography", "Colour grading", "Music and sound design"],
    tools: ["After Effects", "ExtendScript", "Node.js"],
    credits: [
      "Footage: Mixkit (13 clips, Mixkit Stock Video Free License)",
      "Piano: Salamander Grand Piano by Alexander Holm, CC BY 3.0, edited",
      "Strings: VSCO 2 Community Edition (CC0)",
      "Music: original score written for this film",
      "Sound effects: Mixkit, plus whooshes, swells and clock ticks made for the film",
      "Narration: AI voice made with Chatterbox TTS, not a copy of any real person",
      "Type: Cormorant Garamond and Inter",
      "1920 × 1080, 24 fps, subtitled, mixed to -14 LUFS. Also delivered as a 9:16 cut",
    ],
    media: media("the-art-of-being-here", "A woman in silhouette with her arms open against an orange sunset over a city, beside the words A PRESENT LIFE in serif capitals", [
      "WAITING. A woman in silhouette opening a window, the letters of the word drifting apart as if time were stretching",
      "NOW in ivory serif capitals, its O a ring of gold light with a misty forest inside it",
      "Connect: two circles of footage that have just divided like a cell, a coffee-shop table on the left and a woman laughing on the right",
      "NOT A PERFECT LIFE. set inside a single gold ring on deep navy",
    ]),
    story: {
      overview:
        "The Art of Being Here is a self-initiated film about presence. It starts with everything we wait for, the right moment, the right people, the right version of ourselves, and ends on a simple line: it's happening right now.",
      challenge:
        "Make a quiet, reflective film from stock footage without it feeling like a stock montage. Thirteen clips from different places, cameras and light had to look like one world, and the graphics had to feel like part of that world rather than titles laid on top.",
      concept:
        "Every idea is drawn before it is filmed. A clock hand stops just short of the mark, two circles nearly meet, and outlines of one person never quite line up. Then the drawings open into footage: the O of NOW becomes a window onto a forest, a circle divides like a cell into a conversation, and a drawn sun opens into the real one. One thin line runs through the whole film and becomes the horizon a woman walks along.",
      edit:
        "Four movements, timed to the narration. The waiting is slow and drawn. The search races through a city, words like SUCCESS, MONEY, APPROVAL and TOMORROW blur past, then everything stops dead on NOW. The small moments, Notice, Connect, Breathe and Live, each get their own frame before they are joined by one line. The ending holds on the sun and the title long enough to breathe.",
      motion:
        "Rings, rays and construction lines are drawn on with Trim Paths, and footage lives inside them as circular windows. Words enter letter by letter out of a soft blur, and WAITING slowly pulls apart. The lake is moved by a displacement map so its ripples match the drawn rings of breath. The perfect circle is first drawn as one clean path, then softened by hand-placed keyframes before it is carried onto the real sun. The project is generated scene by scene with ExtendScript.",
      sound:
        "An original score for piano and strings, built from the Salamander Grand Piano and VSCO 2 samples, with morning birds, wind, waves and a city street under it. The clock ticks and the whooshes were made for the film. The narration is a close, warm voice with gentle compression, and the music ducks under each line.",
      color:
        "One grade for every shot: exposure, saturation and a three-tone toner in the film's palette, so footage from thirteen sources sits together. Deep navy #090F18 for the drawn world, ivory #F2EBDD for type, gold #D9B77A for light and lines, and a soft sage #A5B49B for quiet words.",
    },
  },
  {
    slug: "the-memory-trap",
    title: "The Memory Trap",
    subtitle: "Your brain doesn't replay the past. It reconstructs it.",
    context: "Self-initiated motion design film",
    date: "2026-12-21",
    categories: ["Motion Graphics Design", "Video Essays", "Cinematic Storytelling"],
    format: "16:9",
    duration: 90,
    summary:
      "A 90-second neuroscience film about why a vivid memory can still be wrong. A childhood birthday shatters, gets rebuilt from pieces and quietly gains a guest who was never there. Drawn and animated entirely in After Effects, with narration, colour-coded subtitles and an original score whose melody changes a little each time it is remembered.",
    role: ["Concept and script", "Research", "Art direction", "Illustration", "Motion design", "Subtitles", "Music and sound design"],
    tools: ["After Effects", "ExtendScript", "Node.js"],
    credits: [
      "Narration: synthetic voice (Microsoft neural voice)",
      "Music and sound effects: original score generated from code, no samples or loops",
      "Research: a reference list of 12 papers on memory, with the open debates noted",
      "Type: Satoshi and Inter",
      "1920 × 1080, 30 fps, subtitled, mixed to -14 LUFS",
    ],
    media: media("the-memory-trap", "A violet birthday scene cracked into glass-like pieces, some of them tinted cyan, above the title THE MEMORY TRAP", [
      "THE BRAIN REBUILDS THE PAST. A family around a birthday cake in violet, with an extra guest in a hat glowing cyan",
      "The misinformation effect in three panels: the original crossing, a later question about a traffic light, and a memory that now contains one",
      "CONFIDENCE ≠ ACCURACY. A faceless figure between two gauges, one violet and one cyan",
      "The birthday picture rebuilt from tiles, marked as stored, missing and filled in later",
    ]),
    story: {
      overview:
        "The Memory Trap is a self-initiated film about how remembering works. It takes one warm, ordinary memory, a childhood birthday, and shows how photographs, stories and conversations can find their way into it.",
      challenge:
        "Say that memory can be wrong without saying that it cannot be trusted. Memories are often accurate, so the narration keeps to can, may and sometimes, and the confidence scene shows being sure and right as well as being sure and wrong. The traffic-light example is labelled on screen as a simplified illustration, not a specific study.",
      concept:
        "Two colours tell the whole story. Violet is the original memory and cyan is anything that arrived later. When a cyan detail slowly turns violet, the viewer has watched it become part of the memory without being told. The film also plays the trick on its audience: the birthday picture at the start is not the one that comes back. The window moves, the parents swap places and three candles become five, and the film never points it out.",
      edit:
        "Six scenes, timed to the narration: trust, the broken recording, the invisible editor, the misinformation effect, confidence and accuracy, and the revelation. A video player that seems to replay the birthday is cut dead halfway through, then the player grows until its picture becomes the next scene. Near the end the film goes almost silent for a second, so the last sentence is properly heard.",
      motion:
        "Everything is drawn in After Effects. The memory breaks into 40 masked 3D fragments, five of which already hold a changed version of the picture. The player's image is scattered and rebuilt with Card Dance across a grid of about 3,000 tiles. The street crossing is isometric without any 3D, using flat shapes and a rotated, squashed grid. The two gauges run on sliders that also control the light on each side of the figure, so confidence and accuracy literally light the person.",
      sound:
        "The score was generated in code and makes the same argument as the picture. Its melody has four notes, and each time it returns another one may have changed, until only the first is left from the original. In the gauge scene, confidence and accuracy each have their own tone, one on the left and one on the right, which cross as the gauges do.",
      color:
        "Neural violet #8875FF for the original memory, electric cyan #48D9E8 for later information, soft white #F1F3F8 for type and candlelight, on deep midnight #080B14. The subtitles use the same code, so photographs, stories and learned later appear in cyan. Built at 16 bits per channel with fine grain, so the dark gradients stay smooth.",
    },
  },
  {
    slug: "the-reality-in-your-head",
    title: "The Reality in Your Head",
    subtitle: "You see the world as your brain interprets it.",
    context: "Self-initiated motion design film",
    date: "2026-12-21",
    categories: ["Motion Graphics Design", "Video Essays", "Cinematic Storytelling"],
    format: "16:9",
    duration: 120,
    summary:
      "A two-minute neuroscience film about why seeing is not the same as copying. A city reflected in an eye breaks like glass, a jacket on a chair becomes a person in the dark, and two equal lines refuse to look equal. Drawn and animated entirely in After Effects, with no footage or photographs, plus narration, colour-coded subtitles and an original score.",
    role: ["Concept and script", "Research", "Art direction", "Illustration", "Motion design", "Subtitles", "Music and sound design"],
    tools: ["After Effects", "ExtendScript", "Node.js"],
    credits: [
      "Narration: synthetic voice (Microsoft neural voice)",
      "Music and sound effects: original score generated from code, no samples or loops",
      "Research: a reference list of 16 papers on perception, with the open debates noted",
      "Type: Clash Display and Inter",
      "1920 × 1080, 30 fps, subtitled, mixed to -14 LUFS",
    ],
    media: media("the-reality-in-your-head", "A close-up of an eye with a man on a terrace and a night city reflected in the iris, above the title THE REALITY IN YOUR HEAD", [
      "What your brain guessed, what was there: one bedroom split in two, a dark figure outlined in amber on the left and a jacket on a chair on the right",
      "PREDICTIVE PROCESSING. Blue signals from the eye and violet signals from memory meet inside a line-drawn head",
      "SAME LENGTH. The Müller-Lyer illusion with dashed amber guides showing that both lines are equal",
      "A man facing a night city overlaid with four layers: sensory information, context, attention and prior knowledge",
    ]),
    story: {
      overview:
        "The Reality in Your Head is a self-initiated film about perception. It opens on a simple question, is what you see what is really there, and spends two minutes letting the viewer find the answer with their own eyes and ears.",
      challenge:
        "Explain how the brain builds experience without slipping into the easy headline that everything is an illusion. The film says plainly that the outside world is real and that only our experience of it is an interpretation. Where the science is unsettled, the screen says so: predictive processing is labelled an influential theory, still being tested.",
      concept:
        "Show it, then explain it. The viewer mistakes a jacket for a person, reads the same sign as a B and as 13, misjudges two equal lines, and hears a sound change with the shape of a mouth. Each demonstration comes before its explanation. The film also ends where it began: the city that shattered on the surface of the eye returns as a whole world held inside it.",
      edit:
        "Six scenes, timed to the narration: the eye, the false alarm, the prediction machine, the illusion, the senses and the revelation. The pace drops whenever the viewer has to do something. The camera freezes for almost four seconds after the lamp comes on, and there are no subtitles while the mouth demonstration plays, because reading would pull the eyes away from the lips.",
      motion:
        "Everything is drawn in After Effects with shapes, solids and effects. The iris is vertical noise bent into a circle with Polar Coordinates, and the reflection breaks into 44 separate 3D pieces. The bedroom is one drawing lit two ways, so nothing moves or is swapped when the lamp goes on. The two lines are exactly 1000 pixels each, and the fins at their ends are driven by expressions so they can flip without touching the length. In the last scene the camera pulls back from a full-frame city to reveal it was lying on the eye all along, with the join hidden between two frames.",
      sound:
        "The score was generated in code for the film and is built on a two-note question, D and E flat, that stays unanswered until the final title, where it resolves for the first time. The bedroom has a creaking door and a quickening heartbeat, cut off by the click of a switch. Before the two lines are revealed as equal, the music stops completely for about a second, which is when the viewer decides.",
      color:
        "Colour carries the argument. Electric blue #3678FF is what comes in through the senses, neural violet #9275FF is what the brain adds, and amber #E6A85C marks doubt and discovery, all on near-black #08090E. The subtitles follow the same rule, so key words turn blue or violet as they are spoken. Built at 16 bits per channel, with fine grain to keep the dark gradients smooth.",
    },
  },
  {
    slug: "the-illusion-of-time",
    title: "The Illusion of Time",
    subtitle: "Why time never feels the same.",
    context: "Self-initiated motion design film",
    date: "2026-12-19",
    categories: ["Motion Graphics Design", "Kinetic Typography", "Video Essays"],
    format: "16:9",
    duration: 72,
    summary:
      "A 72-second motion design film about why five minutes can feel endless and five hours can vanish. A single clock ticks once a second through the whole film while the world around it stretches, rushes, bends into memories and settles into one light. Built in After Effects entirely from shapes and type, with narration, burned-in subtitles and an original score.",
    role: ["Concept and script", "Art direction", "Motion design", "Kinetic typography", "Subtitles", "Music and sound design"],
    tools: ["After Effects", "ExtendScript", "Node.js"],
    credits: [
      "Narration: synthetic voice (Microsoft Edge neural voice)",
      "Music and sound effects: original score generated from code, no samples or loops",
      "Type: Space Grotesk, Inter and Cormorant Garamond",
      "1920 × 1080, 30 fps, subtitled, mixed to -14 LUFS",
    ],
    media: media("the-illusion-of-time", "THE ILLUSION OF TIME in bold white type over echoing indigo outlines of the same words on deep navy", [
      "TIME FEELS DIFFERENT. in heavy black type, the word DIFFERENT set on a band of electric indigo",
      "WE REMEMBER MOMENTS, NOT JUST MINUTES. with small illustrated memories showing through the letters of MOMENTS",
      "A line-drawn head where four signals meet: attention, emotion, novelty and memory, each drawn as its own pattern",
      "THE CLOCK MEASURES. beside a clock face with indigo gears turning behind its hands",
    ]),
    story: {
      overview:
        "The Illusion of Time is a self-initiated motion design film about how we experience time. It starts with a question everyone recognises, why waiting drags and absorption flies, and ends on a quieter one: not how much time we have, but how deeply we live it.",
      challenge:
        "Show that time feels different without claiming that time itself changes. The science is careful here: attention, emotion, novelty and memory shape how we experience and remember duration, while the clock stays the same. The film had to make that difference visible and keep the wording honest.",
      concept:
        "One clock ticks exactly once per second through the whole film, always on the same half-second mark. It ticks through the wait and it ticks in the corner while the colour world rushes past. The clock never changes; only the picture around it does. One line carries the story too: it starts as a clock hand, becomes a timeline, then a person's profile, then a single light, and ends as a clock hand again.",
      edit:
        "Five scenes: The Question, Two Worlds, Memory, Mind and the final thought. The narration sets the timing, and the subtitles are timed to the actual recording, word by word, with key words picked out in indigo. Waiting is slow and bright with almost nothing on screen. Absorption is fast, saturated and cut on a 109 bpm pulse, until it slams into TIME FEELS DIFFERENT.",
      motion:
        "Everything is built from shape layers and type in After Effects, with no footage. The title tears apart in a glitch and resolves with echoing outlines. A timeline bends, breaks and grows small illustrated memories that show through the letters of MOMENTS. Four processes meet inside a line-drawn head, then the clock and the mind face each other before the clocks fade and one light remains. The project is generated scene by scene with ExtendScript, with a step-by-step build guide for every layer.",
      sound:
        "The score was made for the film in code, with no samples. The one-second tick is the only constant, close and dry, and everything else bends around it. Waiting gets a loud tick and room tone. Absorption gets a pulse with plucks and whooshes. Each memory is a piano note with its reversed copy in front of it, so you hear it returning before it arrives. In the mind scene, attention, emotion, novelty and memory each have their own sound: a steady note, a heartbeat, irregular notes and fading echoes.",
      color:
        "Deep Space #080B12 for the background, Electric Indigo #7C83FD for feeling and mind, Silver #B8C5D6 for measurement and Ice White #E6E8ED for type and light. Indigo marks whatever the mind adds, and silver marks what the clock measures. Built at 16 bits per channel so the dark blue gradients stay clean.",
    },
  },
  {
    slug: "the-moment-everything-changed",
    title: "The Moment Everything Changed",
    subtitle: "The wisdom of the Bhagavad Gita.",
    context: "Self-initiated motion design film",
    date: "2026-12-19",
    categories: ["Motion Graphics Design", "Cinematic Storytelling", "Kinetic Typography", "Video Essays"],
    format: "16:9",
    duration: 72,
    summary:
      "A 72-second animated film about the moment Arjuna lowers his bow at Kurukshetra and what Krishna tells him next. Gold-line silhouettes in the style of Indian shadow puppets, a battlefield that shatters as doubt sets in, verse 2.47 written in ink, and four words (Duty, Action, Discipline, Wisdom) before the war turns inward and settles into a mandala. Built in After Effects with narration, burned-in captions and an original score.",
    role: ["Concept and script", "Art direction", "Character design", "Motion design", "Kinetic typography", "Music and sound design"],
    tools: ["After Effects", "ExtendScript", "Node.js"],
    credits: [
      "Narration: synthetic voice (Microsoft Edge neural voice)",
      "Music and sound effects: original score generated from code, no samples or loops",
      "Verses shown: Bhagavad Gita 1.30 and 2.47. An artistic interpretation.",
      "Type: Cinzel Decorative, Cormorant Garamond and Inter; Devanagari in Nirmala UI",
      "1920 × 1080, 30 fps, captioned for social, mixed to -14 LUFS",
    ],
    media: media("the-moment-everything-changed", "KURUKSHETRA. in gold serif type beneath Arjuna drawing his bow, two armies silhouetted against a red sunrise", [
      "Arjuna in close profile, a black silhouette with a gold crown and earring, the armies small on the red horizon behind him",
      "Krishna and Arjuna in the chariot, pulled by white horses through rays of gold light and an unfolding mandala",
      "Bhagavad Gita 2.47 in Sanskrit on parchment, with the meaning beneath: Your right is to the action alone, never to its fruits",
      "LET GO OF THE OUTCOME. in light serif type as a lit Arjuna stands with his bow lowered on a dark ground",
    ]),
    story: {
      overview:
        "The Moment Everything Changed is a self-initiated motion design film about one of the oldest stories of doubt. A warrior faces people he loves across a battlefield and cannot lift his bow. The film tells that moment in five short scenes and lands on the Gita's central idea: focus on your actions, not on controlling every outcome.",
      challenge:
        "Tell a sacred story with respect in 72 seconds, without turning it into a sermon or a cartoon. Krishna had to stay dignified and simple, the Sanskrit had to be correct, and anything written for the film had to be clearly separated from scripture.",
      concept:
        "Five scenes, each with its own mood. Battlefield: a single line becomes sacred geometry, then a sunrise behind two armies at Kurukshetra. Conflict: three faces, teacher, relative and loved one, then the bow lowers and the battlefield breaks apart around him. Wisdom: light opens between the armies and Krishna arrives in the chariot. Message: verse 2.47 is written in ink, followed by Duty, Action, Discipline and Wisdom. Realization: the war moves inside Arjuna and settles into a mandala, ending on Find your clarity.",
      edit:
        "The cut follows the narration line by line, and each scene changes mood with it: heavy and still, tight then breaking, opening and warm, clear and rhythmic, then calm. Captions are burned in for silent social viewing and placed clear of the on-screen type. Every sound effect lands on a specific moment: war drums under the opening line, distant conches as the armies face each other, a deep hit and glass as the world breaks, and near silence when the arrow falls.",
      motion:
        "The figures are built like Indian leather shadow puppets: flat profiles, a large eye and limbs that turn on single joints, so After Effects can do all the acting. Arjuna, Krishna, the chariot, horses and armies are vector artwork with a rim light on every figure. The battlefield shatters into 3D shards that spread out from Arjuna, verse 1.30 drifts behind him in layered Devanagari, and the mandala draws itself ring by ring with trim paths. The whole project is generated scene by scene with ExtendScript, with a step-by-step build guide covering every layer and keyframe.",
      sound:
        "The score was written for the film in code: a tanpura drone, flute, nagada and tabla drums, conches and temple bells, all synthesised from scratch. The first two scenes use the tense colours of Raag Bhairav. When Krishna arrives it opens into the calm of Raag Yaman, with D as the tonic throughout. The music is sidechain-ducked under the narration and mastered to -14 LUFS.",
      color:
        "Earth #211510 and deep crimson #8D302B for war and emotion, antique gold #C18A43 for line work and light, parchment #D9C8A5 for the page in the message scene. Built at 16 bits per channel so the dark red gradients stay clean. Each idea also has its own typeface: Inter for duty, Cormorant Garamond for emotion and Cinzel Decorative for wisdom.",
    },
  },
  {
    slug: "the-mind-you-never-see",
    title: "The Mind You Never See",
    subtitle: "Understanding the power of the subconscious mind.",
    context: "Self-initiated motion design film",
    date: "2026-12-18",
    categories: ["Motion Graphics Design", "Video Essays", "Cinematic Storytelling"],
    format: "16:9",
    duration: 75,
    summary:
      "A 75-second documentary-style motion film about the patterns that shape us before we notice them. One particle becomes a head, a brain lights up as a network, a scent turns into a remembered forest and repeated shapes harden into habit, until a single pause opens a new path. Built in After Effects in midnight blue and gold, with narration, a documentary score and careful, non-clinical wording.",
    role: ["Concept and script", "Art direction", "Motion design", "Kinetic typography", "Compositing", "Sound design and mix"],
    tools: ["After Effects", "ExtendScript", "Node.js"],
    credits: [
      "Narration: synthetic voice (Microsoft Edge neural voice, Brian Multilingual)",
      "Music: \"Ambient Documentary Score\" by ViraMiller on Pixabay",
      "Footage: smoke by Engin_Akyurt, foggy trees by Joe_hackney, ink in water by Borhan335, all on Pixabay",
      "Sound effects: Pixabay (Universfield, DRAGON-STUDIO, floraphonic and others)",
      "Type: Cormorant Garamond and Inter",
      "1920 × 1080, 30 fps, mixed to -14 LUFS",
    ],
    media: media("the-mind-you-never-see", "THE MIND YOU NEVER SEE in light serif type beside a head made of thousands of gold and white particles on midnight blue", [
      "The invisible system: a brain drawn as a glowing network, with the words Information, Patterns, Memories and Behavior listed beside it",
      "Scent to memory: smoke rising from a line-drawn perfume bottle into panels of a foggy forest that lock together into one window",
      "MEMORY. ASSOCIATION. EMOTION. in serif type over layered frames as the forest dissolves into gold particles",
      "The final thought: many lines converge on one point labelled PAUSE, where a gold line breaks away as a different response",
    ]),
    story: {
      overview:
        "The Mind You Never See is a self-initiated motion design film about the subconscious. It asks one question, what if your decisions start before you are aware of them, and answers it in five short parts without lecturing.",
      challenge:
        "Make an abstract, slightly scientific idea feel cinematic, without making claims the science does not support. No percentages, no glowing 'subconscious region' in the brain and no promise of total control. The visuals had to carry the emotion while the words stayed careful: can, may, much of this.",
      concept:
        "Five parts, each with one visual metaphor. The Hook: a single point of light becomes a head made of particles. The Invisible System: a brain as a network of light, clearly labelled as an artistic illustration, not an anatomical map. The Power of Association: a scent becomes a remembered place and a sound becomes an emotion. The Hidden Patterns: random marks repeat until they become a ring, so what you repeat, you reinforce. The Final Thought: many paths meet at a pause, and one breaks away. It ends on Understand your mind. Question your patterns. Choose consciously.",
      edit:
        "The five parts are cut on the chord changes of the score, which come every 5.33 seconds, so every new idea arrives with the music. The narration is timed line by line against the picture, and the music is sidechain-ducked under the voice so it stays full between lines and gives way under each line. Sound effects are sparse, used only where something forms, locks or breaks.",
      motion:
        "Built in After Effects at 16 bits per channel to keep the dark gradients clean, with real motion blur on every moving layer. The brain network, head and pathways are vector drawings animated with trim paths and a moving light. Smoke, fog and ink footage is composited into the scent and memory scenes. Type uses per-character expo-out reveals, masked lines and animated tracking. The project is generated scene by scene with ExtendScript, and a full step-by-step build guide documents every scene and curve.",
      color:
        "A two-colour world: midnight blue #10131C, lifted to #1D2433 in the lit centre and falling to #080A10 at the edges, with gold #D7B77A for what matters and slate blue for structure. Ivory type keeps the narration readable. Gold is held back until a moment needs it, so the last line, Choose consciously, is the warmest thing in the film.",
    },
  },
  {
    slug: "form-feel-function",
    title: "Form / Feel / Function",
    subtitle: "Design is not decoration.",
    context: "Self-initiated motion study",
    date: "2026-12-17",
    categories: ["Motion Graphics Design", "Kinetic Typography"],
    format: "16:9",
    duration: 45,
    summary:
      "A 45-second editorial motion study about what good design actually does. Five short chapters move from Swiss-style shapes on ivory paper to abstract experiments, typography as art and a 2.5D still life, each carrying one line: DESIGN is not DECORATION, THINK BEYOND THE FRAME, LESS, but BETTER, EVERY DETAIL MATTERS and MAKE EVERY FRAME COUNT. Built in After Effects with an original score.",
    role: ["Concept", "Art direction", "Motion design", "Kinetic typography", "Music and sound design"],
    tools: ["After Effects", "ExtendScript", "Node.js"],
    credits: [
      "Music and sound design: original 120 BPM score in D minor, composed and synthesised in code for this film",
      "Type: Bodoni MT, Playfair Display, Inter, Anton and Satoshi",
      "'LESS, but BETTER' after Dieter Rams' tenth principle of good design",
      "1920 × 1080, 30 fps, also delivered as a 1440 × 1080 (4:3) cut",
    ],
    media: media("form-feel-function", "DESIGN is not DECORATION. in black and wine type on ivory paper, with a black circle and a sand square", [
      "THINK BEYOND THE FRAME. on obsidian: an ivory frame with bold sans type, and THE FRAME. in italic serif breaking out of it",
      "LESS, but BETTER. in large Bodoni and condensed type on ivory, with a mirrored ghost of LESS, behind it",
      "EVERY DETAIL MATTERS. on a wine field, with DETAIL measured by thin dimension lines like a spec drawing",
      "MAKE EVERY FRAME COUNT. beside a 2.5D still life of a wine arch, a metallic sphere and a colonnade of fins, with a live frame counter",
    ]),
    story: {
      overview:
        "Form / Feel / Function is a self-initiated motion study: five chapters, five lines about design, and a quiet name reveal at the end. It is meant to show taste and restraint as much as technique.",
      challenge:
        "Say something about design in 45 seconds without it feeling like a list of quotes. Each chapter needed its own look, from flat Swiss shapes to abstract experiments to a 2.5D set, but the film still had to read as one piece with one palette and one rhythm.",
      concept:
        "Five numbered chapters, labelled like an editorial magazine: N° 01 Editorial, N° 02 Experiment, N° 03 Typography, N° 04 Campaign and finally the portfolio card. Each one hands over to the next through a shape on screen, so the black circle from chapter one becomes chapter two's black field, the ivory frame fills to become chapter three's paper, and the camera walks through the arch into the final scene.",
      edit:
        "The cut follows a 120 BPM grid, one beat every 15 frames. Chapters run 7, 8, 8, 10 and 12 seconds, getting a little longer as the film slows down towards the name. Three short moments of total silence sit at the biggest transitions, so the hits after them land harder.",
      motion:
        "Chapter one splits a single seed square into a Swiss composition before the type locks in. Chapter two draws rings, a radial burst and a wine blob with Turbulent Displace, then morphs a polygon with Offset Paths over a rotating grid. Chapter three mirrors a ghost LESS, behind the type and zooms into the full stop until it becomes the next background. Chapter four is a 2.5D still life built from 3D shape layers under an After Effects camera, with a contact shadow, halo ring, dust and a frame counter that ticks with the film. The whole project is generated by ExtendScript, scene by scene, so every timing is exact and the 4:3 version was built from the same code.",
      color:
        "A tight editorial palette: obsidian #171717, ivory paper #F0EBDD, wine #A33B45 and sand #B6A58A, with a light paper texture and fine grain over everything. The score stays in D minor until the name appears, then resolves to D major, so the music and the reveal land on the same moment.",
    },
  },
  {
    slug: "bite-theory-unleash-the-crunch",
    title: "Bite Theory: Unleash the Crunch",
    subtitle: "A burger poster that shouts.",
    context: "Self-initiated food advertising poster",
    date: "2026-12-17",
    categories: ["Poster & Print Design", "Photo Manipulation"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "A bold 4:5 campaign poster for Bite Theory, a burger brand, built in Photoshop from two stock food photographs. A cut-out double smash burger sits on a red sunburst under a huge UNLEASH THE CRUNCH headline, with tucked-in fries, a lime SIGNATURE DOUBLE SMASH badge and a clean row of brand details.",
    role: ["Art direction", "Poster design", "Typography", "Photo manipulation", "Food retouching"],
    tools: ["Photoshop"],
    credits: [
      "Burger and fries photographs: Unsplash",
      "Type: Anton, Satoshi, Inter and Ink Free",
      "Canvas: 4000 × 5000 px at 300 ppi, 7 layer groups",
    ],
    media: design(
      "bite-theory-unleash-the-crunch",
      {
        width: 2000,
        height: 2500,
        alt: "Bite Theory poster: a tall burger with lettuce, tomato, red onion and cheese on a red sunburst background with fries tucked behind it, under the headline UNLEASH THE CRUNCH in cream and lime, with a lime SIGNATURE DOUBLE SMASH badge and the tagline BIG FLAVOUR. ZERO COMPROMISE.",
      },
      "Bite Theory: Unleash the Crunch, a red burger poster with a cream and lime headline",
      [
        "Photos to poster: the original burger and fries photographs beside the finished red Bite Theory poster",
        "Detail: the burger with the lime SIGNATURE DOUBLE SMASH badge overlapping its edge",
        "Detail: the hand-lettered 'the' in a drawn loop, beside the lime CRUNCH headline above the burger",
        "Detail: the fries tucked behind the burger, the tagline and the row of brand details",
      ],
      "jpg",
    ),
    story: {
      overview:
        "Unleash the Crunch is a self-initiated campaign poster for Bite Theory: one hero burger, one loud headline and a red that you can see from across the street.",
      challenge:
        "The two source photos had nothing in common. The burger was shot on black with a reflection under it, and the fries sat on a dark plate on a wooden table. Both had to be cut out and lit so they looked like one product shot on a bright red set.",
      concept:
        "Fast-food poster energy, done cleanly. A big stacked headline, a retro sunburst and halftone texture for movement, and a lime accent that fights the red for attention, so the eye goes from the headline to the burger to the badge.",
      edit:
        "UNLEASH sits in cream across the top and CRUNCH in lime below it, both with a charcoal drop for dimension, and a hand-lettered 'the' in a drawn loop breaks up the block letters. The burger overlaps the bottom of CRUNCH so the headline sits behind the food, with the fries tucked in on either side and a contact shadow underneath. A starburst badge, small sparkles, the tagline with a hand-drawn swoosh and a row of three details finish the layout, and a thin vertical line of micro type runs up the left edge.",
      motion:
        "The PSD is organised into seven named groups: 01 Background (red base, centre lift, sunburst rays, halftone corners, edge burn), 02 Graphics (spotlight disc and a backlight glow behind the burger), 03 Headline, 04 Hero (burger and fries as Smart Objects with their own adjustments), 05 Foreground badge and accents, 06 Type, and 07 Finish. Every adjustment is a separate named layer, so the poster can be reworked for another product without starting again.",
      color:
        "The palette is brand red #C8102E with lime, cream, charcoal and gold accents. The burger went through Camera Raw, selective colour for the cheddar, tomato and lettuce, a food-contrast curve, an underside shadow and a screen key light on the bun. The fries got a golden gradient map and a crisping curve. A global punch curve, a warm gradient map in Soft Light and paper grain tie everything together.",
    },
  },
  {
    slug: "red-light-portrait",
    title: "Red Light",
    subtitle: "One line of light across the eyes.",
    context: "Personal photo manipulation study",
    date: "2026-12-15",
    categories: ["Photo Manipulation", "Poster & Print Design"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "A low-key editorial portrait built in Photoshop from a bright studio photograph. The grey backdrop is taken down to near black and a single strip of red light is cast across the wall and over her eyes, so the whole image is lit by one line.",
    role: ["Art direction", "Photo manipulation", "Retouching", "Colour grading"],
    tools: ["Photoshop"],
    credits: [
      "Original photograph: Raamin ka on Unsplash",
      "Canvas: 3000 × 3750 px, 21 layers",
    ],
    media: design(
      "red-light-portrait",
      {
        width: 2000,
        height: 2500,
        alt: "Red Light portrait: a woman with dark hair in an off-shoulder white ruffled top, looking over her shoulder against a dark wall, with a horizontal strip of red light crossing the wall and her eyes",
      },
      "Red Light: a dark portrait of a woman with a strip of red light across her eyes",
      [
        "Photo to final edit: the original bright studio photograph beside the finished low-key red light portrait",
        "Detail: her face, with the red strip falling across both eyes and the bridge of the nose",
        "Detail: the red strip running along the wall and into her hair and eye",
        "Detail: the white ruffled sleeve, kept clean and grey in the shadow below the light",
      ],
      "jpg",
    ),
    story: {
      overview:
        "Red Light is a personal Photoshop study: one bright studio portrait turned into a dark, cinematic frame lit by a single line of red light.",
      challenge:
        "The original is evenly lit on a light grey backdrop, with a bright white top. To make it feel like a night scene the whole frame had to drop several stops, while the face stayed readable and the white fabric did not turn muddy.",
      concept:
        "One light, one line. A thin red strip crosses the wall at eye level and lands across her eyes like a laser or a light leak, so the eyes become the brightest, most saturated thing in the frame and everything else falls back into shadow.",
      edit:
        "The subject is cut from the backdrop and placed back over it, so the wall can be lit separately. The red strip runs edge to edge across the wall, with a soft glow above and below and a multiply falloff that darkens the wall away from the light. On her face the same strip is painted to follow the brow, eyes and nose, with a screen bloom so it reads as light hitting skin rather than a flat band.",
      motion:
        "The file is built as 21 named layers in numbered groups: the original photo, the wall light strip with its falloff and glow, the subject base with skin retouching and hair detail, low-key curves, muted skin and dodge and burn for the base lighting, the facial red light and its bloom, then the colour grade, a lower-frame falloff, a vignette, fine film grain and final sharpening. Keeping every light and grade step on its own layer meant each version, from v2 to v7, could be balanced without repainting.",
      color:
        "Exposure is pulled down outside the light and the colour is desaturated there, so the frame is almost monochrome apart from the red. Colour balance and a selective colour layer on the red highlights keep the light clean and hot, and a multiply vignette and fine grain finish it as a moody, filmic print.",
    },
  },
  {
    slug: "the-future-is-in-motion",
    title: "The Future Is in Motion",
    subtitle: "Make ideas impossible to ignore.",
    context: "Self-initiated 3D promo film",
    date: "2026-12-14",
    categories: ["3D Animation", "Motion Graphics Design", "Cinematic Storytelling"],
    format: "16:9",
    duration: 45,
    summary:
      "A 45-second 3D promo film built around one invented object, a chrome and glass sphere called KERNEL ONE. It wakes from a single point of light, blooms open, thinks, shatters, re-forms from liquid chrome ribbons and finally becomes a logo-like emblem, carrying the line \"Make ideas impossible to ignore.\" Modelled, animated and rendered in Blender, with an original score.",
    role: ["Concept", "3D design and animation", "Look development", "Kinetic typography", "Compositing", "Music and sound design"],
    tools: ["Blender", "Python", "Node.js"],
    credits: [
      "KERNEL ONE: a fictional object designed for the film",
      "Interface panels: illustrative UI designed for the film",
      "Music and sound design: original 120 BPM score, composed and synthesised in code for this film",
      "Type: Inter",
      "Rendered in Blender Cycles at 1920 × 1080, 30 fps",
    ],
    media: media("the-future-is-in-motion", "KERNEL ONE, a dark chrome sphere split by glowing blue seams, with a ring of glass and light around its middle", [
      "IMAGINATION HAD NO LIMITS? The sphere blooms open into floating chrome petals around a glowing wireframe core",
      "DESIGNED TO THINK. Holographic interface panels and a live node map lit in cyan around the core",
      "After the explosion, the fragments re-form as spiralling ribbons of liquid chrome",
      "The showreel section: a spiked ferrofluid ring, one of six short material and simulation studies",
    ]),
    story: {
      overview:
        "The Future Is in Motion is a self-initiated promo film about what motion design does for an idea. Instead of showing products, it follows one object through six scenes, from a spark to a finished mark.",
      challenge:
        "Show range in 45 seconds without it turning into a random montage. Hard-surface modelling, simulation, interface design, kinetic type and look development all had to appear, and the film still had to feel like one continuous story with one main character.",
      concept:
        "One object, one life. KERNEL ONE starts as a single point of light and asks \"What if.\" It blooms open (IMAGINATION HAD NO LIMITS?), shows its inner workings (DESIGNED TO THINK. BUILT TO INSPIRE.), breaks apart (BEYOND ORDINARY.), re-forms from liquid chrome, and runs through a mini showreel of product, typography, simulation, interface, composition and material shots. In the end it flattens into an emblem above the line \"Make ideas impossible to ignore.\"",
      edit:
        "Six scenes cut to a 120 BPM score, one beat every 15 frames. Three moments of total silence, just before the WHAT IF card, the explosion and the final emblem, give the biggest hits room to land. The showreel section switches shots every 45 frames, and each shot is labelled like a chapter.",
      motion:
        "Every scene is built from a Python script in Blender, each one starting from the end of the last, so the object, materials and lighting carry through without a seam. The explosion uses Voronoi fracture done in code and a single Geometry Nodes tree that turns the debris into particles and then into six liquid chrome ribbons. The final shot uses a dolly zoom from 50 to 135 mm while the sphere flattens into the emblem. The type is animated separately in HTML with scan reveals and a cyan leading edge, then composited over the renders.",
      color:
        "Rendered in Cycles with the AgX Medium High Contrast view: near-black space, polished chrome and dark glass, with one electric blue and a touch of cyan for the seams, data and light. The score moves from D minor to D major on the final emblem, so the colour and the music resolve at the same moment.",
    },
  },
  {
    slug: "saas-launch-fix-ep01",
    title: "SaaS Launch Fix: Episode 01",
    subtitle: "Same product. One version gets skipped. The other gets watched.",
    context: "Self-initiated series, episode 01",
    date: "2026-12-14",
    categories: ["Motion Graphics Design", "SaaS & Product Videos", "Kinetic Typography"],
    format: "16:9",
    duration: 50,
    summary:
      "The first episode of a short educational series on SaaS launch videos. In 50 seconds it shows four fixes on one product, a fictional analytics app called Pulseboard: start with the result, zoom to the one click, let the UI build itself, and put the message in the type. It ends on a side-by-side before and after.",
    role: ["Script", "Motion design", "UI design", "Kinetic typography", "Sound design", "Music"],
    tools: ["HyperFrames", "GSAP", "Node.js"],
    credits: [
      "Product: Pulseboard is a fictional concept product, labelled on screen as a concept",
      "Figures: sample data, labelled on screen as SAMPLE DATA",
      "Music: original 115 BPM electronic bed, composed and rendered in code for this film",
      "Voiceover: synthetic voice (Microsoft Prabhat, en-IN)",
      "Sound effects: Pixabay",
      "Type: Anton, Inter, JetBrains Mono",
      "Rendered at 1920 × 1080, 60 fps; also cut for 9:16 and 4:5",
    ],
    media: media("saas-launch-fix-ep01", "THIS IS WHY YOUR SAAS LAUNCH VIDEO GETS SKIPPED. over a frozen, greyed-out screen recording with an orange playhead", [
      "FIX 01, START WITH THE RESULT: a +38% weekly growth card circled in orange beside the Generate report button",
      "FIX 02, ZOOM TO THE ONE CLICK: the view pushed in to 340% on a green Report ready button, the rest blurred away",
      "FIX 03, LET THE UI BUILD ITSELF: the Pulseboard dashboard assembling on its own in 3D, with no cursor",
      "BEFORE / AFTER, SAME PRODUCT. SAME FEATURES.: a grey login recording marked SKIPPED beside the animated version",
    ]),
    story: {
      overview:
        "SaaS Launch Fix is a self-initiated series of short videos about making software launch videos that people actually watch. Episode 01 covers four fixes in under a minute and is itself built with those fixes.",
      challenge:
        "Most launch videos are a screen recording that opens on a login page. The film had to show why that fails and how to fix it in 50 seconds, on one product, so viewers could see the same features go from skippable to watchable.",
      concept:
        "An editing timeline is the stage. The film opens on a dull screen recording that freezes as an orange playhead slams down at one second, then every fix plays out in front of a timeline that keeps running along the bottom. Each fix gets a numbered tag, a big headline and a one-line note, and it changes the product shot it describes.",
      edit:
        "Everything is cut on a 115 BPM grid, with every scene change on a beat: a 3-second hook, the setup, four fixes of about eight seconds each, a six-second before and after, and the sign-off. The voiceover is placed line by line inside each scene, and burned-in captions highlight the word being spoken, so the film works with the sound off.",
      motion:
        "The scenes are HTML and GSAP, rendered with HyperFrames at 60 fps. Fix one cuts the login screen away and lands on the result card. Fix two pushes the camera in to 340 percent on the one button that matters. Fix three deletes the cursor and lets the dashboard assemble itself in 3D, card by card. Fix four turns the message into kinetic type that slams in on the beat. The sound design stays sparse: soft whooshes on the wipes, one click on the key button, and a bass hit on the freeze.",
      color:
        "Near-black backgrounds with one hot orange for tags, the playhead and key words, so the eye always knows where to go. The product UI keeps its own cool violet and green palette, and the before footage is greyed out so the after reads instantly.",
    },
  },
  {
    slug: "double-exposure",
    title: "Double Exposure",
    subtitle: "One face, seen twice.",
    context: "Personal photo manipulation study",
    date: "2026-12-14",
    categories: ["Photo Manipulation", "Poster & Print Design"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "A cinematic double-exposure portrait built in Photoshop from a single studio photograph. The same face appears twice: once cool and close in electric blue, once huge and glowing red behind her, screened into the fog so the two exposures share one frame.",
    role: ["Art direction", "Photo manipulation", "Colour grading", "Compositing"],
    tools: ["Photoshop"],
    credits: [
      "Original photograph: Behrouz Sasani on Unsplash",
      "Canvas: 4000 × 5000 px, 11 layers",
    ],
    media: design(
      "double-exposure",
      {
        width: 2000,
        height: 2500,
        alt: "Double Exposure poster: a woman with dark hair and a polka-dot blouse lit in deep blue, resting a hand at her cheek, with a giant red-lit close-up of her own face glowing behind her on the left",
      },
      "Double Exposure: a blue-lit portrait of a woman in front of a giant red-lit close-up of her own face",
      [
        "Photo to poster: the original warm studio photograph beside the finished blue and red double exposure",
        "Detail: the blue portrait, with the eyes and the hand at her cheek kept sharp",
        "Detail: the giant red exposure behind her, with skin texture and a lit eye showing through the screen blend",
        "Detail: where the two exposures meet, red light spilling over the polka-dot collar into the blue",
      ],
      "jpg",
    ),
    story: {
      overview:
        "Double Exposure is a personal Photoshop study: one portrait, used twice, to show a person and the way she is remembered at the same time.",
      challenge:
        "Make a double exposure from a single photo. With only one face to work with, the two exposures had to feel like different moments rather than a copy pasted behind itself, and the eyes of both had to stay readable.",
      concept:
        "Close and far, cold and warm. The real portrait sits in front in cool blue, calm and composed. Behind her, the same face is blown up far past the frame and lit red, so it reads as a memory or a reflection rather than a second person.",
      edit:
        "The front portrait sits right of centre with room for the larger face on the left. The red exposure is the same photograph scaled to more than twice the size, placed so its eyes sit just above and beside hers and screened over a blue lit backdrop and soft fog. A falloff layer fades her body into black at the bottom, so the poster ends in shadow instead of a hard crop.",
      motion:
        "The file is built as 11 named layers: background, blue backdrop light, atmospheric fog, the blue portrait, two red rim lights on the jaw and neck in Linear Dodge, a body falloff, the giant red face and a red bloom in Screen, a multiply vignette and an overlay film grain. Keeping each light on its own layer made it possible to balance the two exposures by opacity alone.",
      color:
        "The warm studio photograph is pushed into two colours. The front exposure is a deep electric blue with lifted blacks, and the back exposure is a hot red to magenta with soft bloom. Thin red rim light on her jaw and neck ties the two together, and grain plus a vignette keep the whole piece moody and filmic.",
    },
  },
  {
    slug: "motion-that-sells",
    title: "Motion That Sells",
    subtitle: "Your brand deserves more than static.",
    context: "Self-initiated promo film",
    date: "2026-12-11",
    categories: ["Motion Graphics Design", "3D Animation", "Kinetic Typography"],
    format: "16:9",
    duration: 30,
    summary:
      "A 30-second 4K promo for my own motion work, made for founders and creative directors. Kinetic type turns into a live SaaS dashboard, the dashboard's last data point becomes a glass-and-chrome 3D sculpture, and it all lands on one line: Motion That Sells. Built in code with HTML, GSAP and three.js.",
    role: ["Concept", "Script", "Motion design", "3D design", "Kinetic typography", "Sound design"],
    tools: ["HyperFrames", "GSAP", "three.js"],
    credits: [
      "Dashboard: \"Northline\", a fictional SaaS product designed for the film",
      "Sound effects: Pixabay",
      "Type: Space Grotesk, Inter",
      "Rendered at 3840 × 2160, 30 fps",
    ],
    media: media("motion-that-sells", "MOTION THAT SELLS in white and blue type beside a glass and chrome sphere inside thin chrome rings, with a teal Available for projects dot", [
      "The Northline dashboard after the switch to Annual: revenue, users and trial KPIs, a rising revenue line, weekly bars and a 72% activation ring",
      "The 3D hero: a faceted glass shell around a chrome core inside three chrome gyroscope rings, lit by blue studio strips",
      "The split: rings align into a single band as the glass shell breaks into blue facets around the chrome core",
      "EVERY FRAME WITH INTENT. — left-aligned editorial type with INTENT. filled in electric blue above a thin rule",
    ]),
    story: {
      overview:
        "Motion That Sells is a self-initiated promo for my motion design work. In 30 seconds, a founder or creative director should come away thinking this person makes products look expensive, and then read \"Available for projects.\"",
      challenge:
        "Show product UI, 3D and kinetic typography in one short film without it feeling like a sampler. Every shot had to lead into the next, the film had to work with no music bed, and a written list of clichés was banned up front: generic fade-and-slide on everything, text that drifts after it lands, pulsing loops, lens flares, HUD brackets and centring every shot.",
      concept:
        "The object becomes the world. The full stop of \"STATIC.\" grows into a blue disc that floods the frame, the dashboard assembles out of that blue, the chart's last data point turns into a glowing particle, the particle explodes and converges into a 3D sculpture, and the sculpture returns small beside the final title.",
      edit:
        "Five shots in 30 seconds: hook, product, 3D, kinetic type and finale. There are no plain cuts. Each hand-off is a designed transform: a flood, a punch-in on a data point, a white-blue flash, a cube roll and a whip with horizontal blur. The final frame holds for more than two seconds so the line can be read.",
      motion:
        "Arrivals use expo and power4 ease-outs, camera moves use power2 in-out, and exits run 40 to 50 percent shorter than entrances. Springs are used only on card positions, never on opacity or colour. Letters stagger by one frame, words by 0.08 seconds and cards by 0.07. The dashboard's KPIs roll, the chart redraws when the cursor switches to Annual, and a slot word cycles SaaS launches, product demos, brand films and pitch decks before landing on BRANDS THAT SCALE. The 3D studio is a seeded three.js scene: 1,800 particles, a glass icosahedron with real transmission around a chrome core, three gyroscope rings, and an environment that rotates so the highlights sweep while the object stays still. Every frame is calculated from time alone, so the render is exact at 4K.",
      sound:
        "No music bed, by design. Every sound is tied to something on screen: a riser into an impact on STATIC., whooshes on the flood and the punch-in, soft pops for the card groups, a click for the cursor, a cinematic swell into a bass hit on the 3D split, ticks on the slot word and a final bass hit as the title lands.",
      color:
        "A deep navy ground falling off to near-black, with 3 percent film grain and a light vignette. Off-white type and a muted blue-grey for secondary text. Electric blue carries one meaning per shot, and teal appears only on live, positive states: the chart's up-tick and the Available dot.",
    },
  },
  {
    slug: "slit-portrait",
    title: "Slit Portrait",
    subtitle: "Seen in slices. Still looking back.",
    context: "Personal experimental portrait poster",
    date: "2026-12-12",
    categories: ["Poster & Print Design", "Photo Manipulation"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "An editorial portrait poster that hides a face behind 31 black, blade-like strips. The strips rise in an arch, swell and pinch along their length, and thin out across the eyes so the gaze still comes straight through. Generated in code at print size from a single studio photograph.",
    role: ["Art direction", "Poster design", "Photo manipulation", "Generative design"],
    tools: ["Python", "NumPy", "Pillow"],
    credits: [
      "Original photograph: Unsplash (photo POtlM7Oa0mE)",
      "Print size: 3600 × 5400 at 300 ppi (12 × 18 in)",
    ],
    media: design(
      "slit-portrait",
      {
        width: 2000,
        height: 3000,
        alt: "Slit Portrait poster: a woman with red lips and blue eyes on an ivory background, covered by tall black tapering strips that rise in an arch, thinner across her eyes",
      },
      "Slit Portrait: a portrait seen between tall black tapering strips, with the eyes and red lips showing through",
      [
        "Photo to poster: the original studio photograph beside the finished slit poster",
        "Detail: the strips narrow across the eye line so both eyes read clearly between them",
        "Detail: the red lips between the blades, with the strips swelling and pinching along their length",
        "Detail: the outer strips start lower and taper to sharp points, forming the arch around the head",
      ],
      "jpg",
    ),
    story: {
      overview:
        "Slit Portrait is a personal poster study: how much of a face can you cover and still meet its eyes?",
      challenge:
        "Cover most of a portrait with solid black and keep it calm, elegant and instantly readable. The strips had to feel drawn, not stamped, stay razor-sharp at print size, and never land on the eyes.",
      concept:
        "Blinds that look like blades. Thirty-one vertical strips stand in front of the portrait like a slatted screen, but each one tapers to a point and swells like a brush stroke, so the screen feels alive rather than mechanical. The centre strips reach the top of the frame and the outer ones start lower, building an arch that echoes the shape of the head.",
      edit:
        "The photograph is cropped to 2:3 around the face and pushed in so the portrait fills about 80 percent of the frame. The strips run between 9.5 and 90.5 percent of the width with a slight irregularity in spacing, start on a steep arch, taper to a point at the top and keep going to the bottom edge.",
      motion:
        "Every strip is built in code rather than drawn. Each gets its own width, one or two pinches along its length and a sharp tip, and all of them thin by up to 55 percent where they cross the eye line, so the gaze reads through. The edges are calculated exactly per pixel, which keeps every point crisp and anti-aliased at 3600 × 5400.",
      color:
        "A warm grade moves the cool grey studio backdrop towards ivory and beige while keeping the skin natural, with a gentle S-curve for contrast and a fine film grain so the print reads like film. The strips are a soft near-black rather than pure black, which leaves the red lips and blue eyes as the only strong colours.",
    },
  },
  {
    slug: "codevibe-crm-short",
    title: "Connected Travel CRM",
    subtitle: "One customer. Nine connected tools. One automated workflow.",
    brand: "Codevibe",
    context: "YouTube Short for Codevibe",
    date: "2026-12-08",
    categories: ["Motion Graphics Design", "SaaS & Product Videos", "Social Media Videos"],
    format: "9:16",
    duration: 45,
    summary:
      "A 45-second vertical product film for Codevibe that walks one travel customer through a connected CRM: lead captured, itinerary sent, call scored by AI, payment, contract and reminders handled on their own. Built entirely in After Effects from code, in 3D, cut on a 120 BPM grid.",
    role: ["Script", "Motion design", "UI animation", "3D camera", "Sound design", "Voiceover direction"],
    tools: ["After Effects", "ExtendScript", "Node.js"],
    credits: [
      "Interface: illustrative UI designed for the film, labelled on screen as a case-study demo",
      "Time figures: case-study estimates of by-hand steps, labelled on screen as not a measured client result",
      "Music: original 120 BPM synth score, composed and rendered in code for this film",
      "Voiceover: synthetic voice (Microsoft Andrew Multilingual)",
      "Type: Poppins, Inter, JetBrains Mono",
      "Logo: Codevibe's official mark",
    ],
    media: media("codevibe-crm-short", "ONE AUTOMATED WORKFLOW. above a customer record linked to nine tool nodes on a deep navy background", [
      "EVERY LEAD. CAPTURED AUTOMATICALLY. — an Instagram ad card feeding a new CRM lead that is assigned to an agent and welcomed on WhatsApp",
      "EVERY CALL. TRANSCRIBED. ANALYSED. SCORED. — a call card, a live waveform, a Hindi transcript with its English line and an 82/100 call score",
      "PAYMENTS TRIGGER CONTRACTS. — a paid instalment card followed by a five-step chain from payment to signed, stored contract",
      "1.2 HOURS struck through in coral above 4 MINUTES in teal — estimated admin time per customer",
    ]),
    story: {
      overview:
        "A YouTube Short for Codevibe, a software studio, showing what a connected CRM does for a travel business. It follows one customer, Priya, from the first ad tap to a signed contract.",
      challenge:
        "Explain nine integrations and a whole sales pipeline in 45 seconds without turning into a feature list, keep every screen readable on a phone, and stay honest: the interface is illustrative and the time saving is an estimate, so both had to be labelled on screen.",
      concept:
        "Chaos, then one thread. The film opens on spreadsheets, WhatsApp Web, a dialer and payment sheets scattered in 3D space with a cursor jumping between them. One question interrupts it, the windows collapse into nine labelled nodes around a single customer record, and from there every scene is one step of the same customer's journey.",
      edit:
        "Seven scenes on a 120 BPM grid: hook, one customer, lead capture, itinerary and calls, payments and reminders, before-and-after, and the brand ending. Scenes hand over with designed moves instead of cuts — a push left, a lift up, a blue-and-navy panel wipe — and the voiceover was timed line by line into windows on that grid.",
      motion:
        "Everything was built by script in After Effects: a single ExtendScript file lays out every card, chip, button and headline and bakes every curve frame by frame. Cards flip in from depth on 3D rigs under a moving camera, data pulses travel along the connection lines, a lead name types on, buttons press, a waveform records and settles, the call score ring fills and the 72 minutes count down to 4.",
      sound:
        "An original 120 BPM score written and rendered in code (kick, bass, pads and arpeggios) with UI sound design on the same timing — clicks, blips and sweeps for each interaction. The voiceover is ducked in over the music and the mix is mastered to -14 LUFS for YouTube.",
      color:
        "Codevibe's deep navy with its blue and teal for emphasis. Each tool gets its own accent — green for WhatsApp, coral for calls, amber for contracts — so the eye can follow a step without reading a label.",
    },
  },
  {
    slug: "codevibe-validate-first",
    title: "Validate First",
    subtitle: "Build the right thing. Then build it right.",
    brand: "Codevibe",
    context: "Social reel for Codevibe",
    date: "2026-12-03",
    categories: ["Motion Graphics Design", "Kinetic Typography", "Social Media Videos"],
    format: "9:16",
    duration: 21,
    summary:
      "A 21-second vertical reel for Codevibe that argues one idea: validate before you build. A CB Insights statistic, a puzzle piece that doesn't fit and a dart that does, cut to a 120 BPM house track.",
    role: ["Script", "Motion design", "Kinetic typography", "Illustration animation", "Sound design"],
    tools: ["Remotion", "React"],
    credits: [
      "Statistic: CB Insights, analysis of 111 startup post-mortems (source shown on screen)",
      "Footage: Pexels videos 8632599 and 8632602",
      "Photos: Unsplash (Wanted), Pexels 4307704 (Used) and 4199524 (Paid for)",
      "Music: \"Deep Tech House Short\" by alexzavesa, Pixabay, re-edited to 21 seconds",
      "Sound effects: Pixabay",
      "Type: Space Grotesk, Inter, JetBrains Mono",
      "Logo: Codevibe's official mark",
    ],
    media: media("codevibe-validate-first", "VALIDATE FIRST. in bold navy and blue type above a teal check mark on a light grid", [
      "35% said nobody needed what they built — a grid of 111 squares with the matching share lit in blue, sourced to CB Insights",
      "Not bad code. Not bad design. The wrong problem. — a blue puzzle piece bouncing off a triangular slot",
      "Then your product gets Wanted, Used and Paid for — rising 3D bars above three photo cards",
      "Great products aren't luck. They're tested bets. — a dart in the bullseye of a navy and blue target",
    ]),
    story: {
      overview:
        "A short social reel for Codevibe, a software studio. It makes one argument to founders before they spend money on a build: check that people want it first.",
      challenge:
        "Turn advice that sounds obvious into something that stops the scroll, backed by a real number, in about 20 seconds and readable with the sound off.",
      concept:
        "Start with a provocation, prove it, then flip it. \"Stop building your app\" interrupts a progress bar at 87 percent. CB Insights' study of 111 failed startups supplies the proof: 35 percent said nobody needed what they built. The cause isn't bad code or bad design but the wrong problem, so the answer is to validate first, and the reel ends on the difference between luck and a tested bet.",
      edit:
        "Nine beats in 21 seconds: hook, authority, number, twist, concept, payoff, reframe, punchline and end card. Scenes overlap rather than cut, and every change sits on the 120 BPM grid, with three designed transitions (a slab sweep, a disc that collapses into a line and a burst of stars) carrying the bigger turns.",
      motion:
        "Each line has a matching object. 111 squares fill in and the 35 percent light up blue while the number counts. A puzzle piece squashes and bounces off a slot it can't fit, a check mark pops for VALIDATE FIRST, bars rise with Wanted, Used and Paid for, a die tumbles for luck and a dart lands in the bullseye. All of it is animated in code with Remotion, with springs and squash-and-stretch on every hit.",
      sound:
        "A 120 BPM house track, re-edited to 21 seconds so its drop meets the end card, kept under sparse effects: pops for the words, whooshes on transitions, a run of ticks while the number counts, a thud on the wrong problem and a riser into the logo.",
      color:
        "A warm off-white grid with Codevibe navy for weight and its blue and teal for emphasis. Small coral, amber, violet and pink shapes add energy but never carry meaning.",
    },
  },
  {
    slug: "citrea-glow",
    title: "CITRÉA — Glow",
    subtitle: "Your daily dose of radiance.",
    context: "Concept skincare poster for CITRÉA Skin Lab, a fictional brand",
    date: "2026-12-03",
    categories: ["Poster & Print Design", "Photo Manipulation"],
    kind: "design",
    format: "9:16",
    duration: 0,
    summary:
      "A vertical campaign poster for CITRÉA Skin Lab, a concept skincare brand: a vitamin C and niacinamide serum standing in front of an oversized GLOW, with oranges and aloe in warm window light. Built in Photoshop as a layered 1080 × 1920 file with live type.",
    role: ["Art direction", "Poster design", "Label design", "Compositing"],
    tools: ["Photoshop"],
    credits: [
      "CITRÉA Skin Lab is a fictional brand created for this concept; product claims are illustrative",
      "Type: Anton, Acumin Pro Extra Condensed, Segoe UI",
      "Format: 1080 × 1920 (9:16)",
    ],
    media: design(
      "citrea-glow",
      {
        width: 1080,
        height: 1920,
        alt: "CITRÉA Skin Lab poster: a glass dropper bottle of vitamin C and niacinamide serum in front of the giant word GLOW, with orange halves and aloe on a burnt-orange background, under the headline CLARIFY. BRIGHTEN. ILLUMINATE.",
      },
      "CITRÉA poster: a serum bottle in front of the giant word GLOW on a warm orange background",
      [
        "Plate to poster: the blank-label image plate beside the finished CITRÉA poster",
        "Detail: the CITRÉA label set on the bottle's paper texture",
        "Detail: orange halves and aloe with water droplets, below the GLOW lettering",
        "The layer build: the final poster beside its ten Photoshop groups, from background to color grading",
      ],
      "jpg",
    ),
    story: {
      overview:
        "A 9:16 campaign poster for a radiance serum from CITRÉA Skin Lab, a brand invented for this concept. One word, one bottle and one colour carry the idea.",
      challenge:
        "Fit a headline, a product, its ingredients, four benefits and a sign-off into a narrow vertical frame without losing the single message: glow.",
      concept:
        "Let the type live in the same light as the product. GLOW spans the frame behind the bottle, catches the palm shadow and takes the bottle's cast shadow, so it reads as part of the set instead of a caption on top of it.",
      edit:
        "Everything hangs on 64-pixel side margins. The headline sits top left, GLOW fills the middle, and the bottle stands right of centre, overlapping the O and W. Oranges and aloe balance it from the lower left, while the actives and benefits fill the quiet space around the base.",
      motion:
        "GLOW is set in Anton and scaled to the full width between the margins. Acumin Pro Extra Condensed Bold handles the headline, actives and tagline; Segoe UI carries the brand and supporting lines. The label repeats the system in Multiply, so the lettering picks up the paper's own shading.",
      color:
        "Ten groups. The bottle, oranges and aloe are smart objects with editable masks, so the type can sit between background and product. A burnt-orange gradient deepens the top, then a sunlight bloom, vignette, light warm tone, vibrance and a gentle contrast curve finish a palette of burnt orange, cream and espresso.",
    },
  },
  {
    slug: "zestra-energy-ad",
    title: "ZESTRA — Feel the Energy",
    subtitle: "Fuel your every moment.",
    context: "Concept product ad for ZESTRA, a fictional energy drink",
    date: "2026-12-02",
    categories: ["Poster & Print Design", "Photo Manipulation"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "A product ad for ZESTRA, a concept energy drink in Blood Orange × Mango: a blank aluminium can turned into a finished, branded product, set on a glossy white pedestal with fresh fruit against a bright turquoise studio. Built in Photoshop as a layered 2400 × 3000 file.",
    role: ["Art direction", "Advertising design", "Packaging design", "Photo compositing"],
    tools: ["Photoshop"],
    credits: [
      "ZESTRA is a fictional brand created for this concept",
      "Type: Gotham Bold, Gotham Medium",
      "Format: 2400 × 3000 at 300 ppi (4:5)",
    ],
    media: design(
      "zestra-energy-ad",
      {
        width: 2400,
        height: 3000,
        alt: "ZESTRA energy drink ad: a white, orange and red can with condensation on a glossy white pedestal, blood orange slices and mango either side, floating slices on a turquoise background, under the headline FEEL THE ENERGY.",
      },
      "ZESTRA ad: a white and orange energy drink can with blood orange and mango on a turquoise background",
      [
        "Source images to ad: the blank can and fruit images beside the finished ZESTRA ad",
        "Detail: the can label, condensation droplets and the New Flavor badge",
        "Detail: the blood orange slice on the pedestal, beside the orange-to-red label wave",
        "The layer build: the final ad beside its eight Photoshop groups, from background to film grain",
      ],
      "jpg",
    ),
    story: {
      overview:
        "A launch ad for a new flavour from ZESTRA, an energy drink invented for this concept. One 4:5 frame introduces the can, the flavour and the feeling.",
      challenge:
        "Start with a blank metal can and separate fruit images, each lit differently, and make them read as one product shot: one light direction, one surface, one colour world, with the can as the clear hero.",
      concept:
        "Cold against warm. A cool turquoise studio makes the hot colours of blood orange and mango feel brighter, and the same gradient runs through the label, so the drink looks like it was poured from the fruit beside it.",
      edit:
        "The can stands on the centre line and takes up just over half the height of the poster. Fruit sits in two groups at its base to form a stable triangle, while four floating slices, blurred by different amounts, add depth and movement. The headline sits above, the tagline and flavour below, and a faint oversized ZESTRA runs behind the can.",
      motion:
        "Everything is set in Gotham. FEEL THE ENERGY. carries the weight in bold, and the brand, tagline and flavour lines are small and widely tracked around it. The can repeats the system at packaging scale: wordmark, short orange rule, flavour, descriptor and volume, with a tilted New Flavor badge breaking the symmetry.",
      color:
        "Eight groups. The can was cut out with Select Subject, desaturated and lifted to a matte white, then given a mango-to-blood-orange wave, condensation, a softbox highlight, a warm left edge and a cyan rim on the right. Ambient and contact shadows and a soft reflection sit it on the pedestal. A warm-left, cool-right soft-light split, vibrance, contrast and a light film grain tie everything together.",
    },
  },
  {
    slug: "beyond-visibility",
    title: "Beyond Visibility — Issue 01",
    subtitle: "Identity, fragmented in three frames.",
    context: "Personal experimental editorial poster",
    date: "2026-12-02",
    categories: ["Poster & Print Design", "Photo Manipulation"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "An experimental editorial poster: a graphite, leather-like surface with three rounded windows cut through it, each revealing one slice of a portrait — eyes, nose, lips. The title is pressed into the surface in a tall display serif. Built in Photoshop as a layered, print-size file.",
    role: ["Art direction", "Poster design", "Photo manipulation", "Typography"],
    tools: ["Photoshop"],
    credits: [
      "Original photograph: Andrey Zvyagintsev / Unsplash",
      "Type: Scotch Display Compressed, Segoe UI Semibold",
      "Print size: 3600 × 5400 at 300 ppi (12 × 18 in)",
    ],
    media: design(
      "beyond-visibility",
      {
        width: 2000,
        height: 3000,
        alt: "Beyond Visibility poster: a dark graphite textured card with the words BEYOND and VISIBILITY pressed into it, and three staggered rounded windows showing a woman's eyes, nose and red lips",
      },
      "Beyond Visibility: three staggered windows in a graphite surface reveal a woman's eyes, nose and red lips",
      [
        "Photo to poster: the original studio photograph beside the finished graphite poster",
        "Three colour versions: the red and blue duotone, the natural face on a split-lit surface, and the final graphite",
        "Detail: the nose and lips windows up close, with depth shadow along the cut edges and the red lips as the strongest colour",
        "Detail: BEYOND debossed into the textured surface above the eyes",
      ],
      "jpg",
    ),
    story: {
      overview:
        "Beyond Visibility is a poster for an imagined experimental editorial series. A portrait sits behind a heavy graphite surface, and three windows decide how much of it you are allowed to see.",
      challenge:
        "Hide most of a face and keep it instantly readable. The surface had to feel like a real material with real cuts in it, the title had to belong to that material, and the portrait had to stay natural inside such a dark frame.",
      concept:
        "Identity, fragmented in three frames. Eyes, nose and lips each get their own window, and the windows slide out of line with each other while the face behind them stays perfectly still — broken up, but never distorted.",
      edit:
        "Three identical pill-shaped windows step right, then left, down the centre of a rounded card on black. The title splits around them, BEYOND above and VISIBILITY below, with small editorial lines in the four corners. A depth shadow inside each window and a thin light on the cut edge push the portrait behind the surface.",
      motion:
        "The title is set in Scotch Display Compressed, a tall high-contrast serif, at one shared cap height, then debossed with a downward bevel, an inner shadow and a highlight on the lower lip, so the texture runs through the letters. The issue line, series name, caption and date are set small and tracked out in Segoe UI Semibold.",
      color:
        "The poster went through three versions in the same layered structure. It began as a red and cyan duotone, moved to a natural face with the split lighting kept on the surface only, and ended in graphite with the coloured light and speckle switched off. Curves warm the skin and cool the shadows, a saturation trim keeps it natural, and against the grey surface the red lips become the one loud colour. Micro-dot stipple and film grain finish the surface.",
    },
  },
  {
    slug: "frosted-reveal",
    title: "Clarity Unveiled — Frosted Reveal",
    subtitle: "Look closer. The detail never lies.",
    context: "Personal poster study in texture, focus and type",
    date: "2026-11-28",
    categories: ["Photo Manipulation", "Poster & Print Design"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "A close-up portrait hidden behind frosted, textured glass, with one clear strip cut through it so only the eyes come through in sharp detail. Ghosted CLARITY and UNVEILED type frames the face, and a viewfinder bracket turns the reveal into a moment of focus. A 4:5 social poster.",
    role: ["Art direction", "Poster design", "Photo manipulation", "Typography"],
    tools: ["Photoshop"],
    credits: ["Format: 1080 × 1350 (4:5 social poster)"],
    media: design(
      "frosted-reveal",
      {
        width: 1080,
        height: 1350,
        alt: "Clarity Unveiled: a face blurred behind textured frosted glass, with a single clear horizontal strip showing two sharp blue-green eyes, LOOK CLOSER above it, THE DETAIL NEVER LIES below, and the faded words CLARITY and UNVEILED at the top and bottom",
      },
      "Clarity Unveiled: a face behind frosted glass with one clear strip revealing sharp blue-green eyes",
      [
        "The Frosted Reveal post as it appears in a phone feed, at 1080 × 1350",
        "Detail: LOOK CLOSER above the clear strip, the left eye sharp against the frosted surface around it",
        "Detail: the right eye, the viewfinder corner bracket and THE DETAIL NEVER LIES",
        "Detail: the embossed frosted-glass texture over the blurred face, with the ghosted letters of UNVEILED below",
      ],
      "jpg",
    ),
    story: {
      overview:
        "Frosted Reveal is a personal poster study about attention: a face you cannot quite see, and one window where everything is perfectly clear.",
      challenge:
        "Hide almost the whole subject and still make the image feel like a portrait. The frosted areas had to stay readable as a face, the eyes had to be sharp enough to reward a second look, and the type had to sit inside the texture instead of floating on top of it.",
      concept:
        "Clarity is unveiled. The frosted glass is everything we usually see — soft, surface-level, out of focus. One clean cut opens it up, and the detail behind it is the truth. The copy says the idea twice: LOOK CLOSER, THE DETAIL NEVER LIES.",
      edit:
        "The clear strip runs the full width at eye level, about a third of the way down, and is the only sharp, saturated area in the frame. Two corner brackets, top right and bottom left, mark it like a camera viewfinder locking focus. Everything else stays soft and low-contrast, so the eye lands on the eyes first and then travels out to the type.",
      motion:
        "A heavy geometric sans in two roles. CLARITY and UNVEILED are set huge and ghosted into the glass, so the texture runs through the letters. LOOK CLOSER and THE DETAIL NEVER LIES are small, solid white labels placed at opposite corners of the strip, and a quiet tracked credit line closes the poster at the bottom.",
      color:
        "A narrow, muted palette: warm skin tones and cool slate shadows under the frost, with the full colour held back for the reveal, where the blue-green irises are the most saturated point in the image. A soft pink blush in the letters of UNVEILED echoes the skin beneath, and an embossed paper-like grain gives the glass its physical surface.",
    },
  },
  {
    slug: "velmora-ember-noir",
    title: "VELMORA — Ember Noir",
    subtitle: "Where darkness becomes desire.",
    context: "Concept fragrance key visual for VELMORA, a fictional luxury perfume house",
    date: "2026-11-28",
    categories: ["Poster & Print Design"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "A launch key visual for Ember Noir, an extrait de parfum from the concept house VELMORA: a crimson bottle on a dark volcanic plinth, framed by red berries and petals and reflected in black water, under a quiet gold serif lockup. Designed as a 4:5 Instagram feed post.",
    role: ["Art direction", "Product key visual", "Typography", "Colour grading"],
    tools: ["Photoshop"],
    credits: [
      "VELMORA and Ember Noir are a fictional brand and product created for this concept",
      "Format: 1080 × 1350 (4:5 Instagram feed post)",
    ],
    media: design(
      "velmora-ember-noir",
      {
        width: 1080,
        height: 1350,
        alt: "VELMORA Ember Noir: a square crimson perfume bottle with a dark cap on a rough black stone, red berries and petals either side, a red glow behind it, reflected in black water above the gold words EMBER NOIR, Extrait de Parfum, Where darkness becomes desire",
      },
      "VELMORA Ember Noir: a crimson perfume bottle on black stone in a red glow, with a gold serif lockup",
      [
        "The Ember Noir post as it appears in a phone feed, at 1080 × 1350",
        "Detail: the crimson glass bottle, its framed label and the dark cap against the red halo",
        "Detail: red berries on a bare branch and the rough volcanic plinth, catching the red rim light",
        "Detail: the plinth's reflection in black water and the gold lockup — Ember Noir, Extrait de Parfum, Where darkness becomes desire",
      ],
      "jpg",
    ),
    story: {
      overview:
        "A launch key visual for Ember Noir, the extrait de parfum of VELMORA, a luxury fragrance house invented for this concept. One image has to set the mood of the scent and stop the scroll as a single 4:5 Instagram post.",
      challenge:
        "Fragrance cannot be shown, only suggested. The image had to say warm, dark and seductive without a model or a word of copy beyond the name, keep the bottle the clear hero at phone size, and still read as premium rather than loud in a frame that is almost entirely red and black.",
      concept:
        "Ember Noir: a glowing ember resting on cooled lava. The crimson bottle sits on a rough black plinth like heat held inside dark stone, with red berries and petals as hints of the fruity, floral heart and still black water below to add depth and quiet.",
      edit:
        "A strict centre axis: the wordmark at the top, the bottle at the optical centre on its plinth, the lockup at the bottom. A red halo sits directly behind the bottle so the glass separates from the background, while the branch on the left and the petals on the right frame the plinth without crossing it. The lower third is left to the reflection so the type has calm, dark space to sit in.",
      motion:
        "A high-contrast classical serif in gold, set in wide-tracked capitals to feel like engraving. The hierarchy is three steps: EMBER NOIR large, EXTRAIT DE PARFUM small, then a thin rule and the tagline, Where darkness becomes desire. The same lockup is repeated in miniature on the bottle's label, so the product and the poster carry one identity.",
      color:
        "Two colours and one metal. Crimson for the glass and the halo, near-black for the stone, water and edges, and warm gold reserved for the type and the bottle collar. The red falls off into black toward every corner, the plinth keeps only a red rim light, and the reflection is darkened so it never competes with the bottle above it.",
    },
  },
  {
    slug: "afterglow",
    title: "Afterglow — Cinematic Portrait",
    subtitle: "One beam of light. Everything else in shadow.",
    context: "Personal cinematic relight and colour study",
    date: "2026-11-27",
    categories: ["Photo Manipulation", "Poster & Print Design"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "A flat, evenly lit studio portrait relit in Photoshop: a deep teal room and a single warm orange beam that cuts straight through the face, as if a door had opened on a film set. Every light in the frame was built in post.",
    role: ["Art direction", "Photo manipulation", "Relighting", "Colour grading & retouching"],
    tools: ["Photoshop"],
    credits: ["Format: 1600 × 2000 at 300 ppi (4:5)", "All lighting effects built in Photoshop"],
    media: design(
      "afterglow",
      {
        width: 1600,
        height: 2000,
        alt: "Afterglow: a woman in a wide-brimmed hat looking over her shoulder in a deep teal room, a narrow vertical beam of orange light falling across one eye, her lips and her shirt",
      },
      "Afterglow: a woman in a hat in a teal room, cut by a single vertical beam of orange light",
      [
        "Before and after: the raw, evenly lit portrait on a dark grey backdrop beside the final teal-and-orange relight",
        "Detail: the orange beam splitting the face — one eye in warm light, the other in cool shadow",
        "Detail: the beam crossing the linen shirt, warm fabric texture inside it and teal shadow either side",
        "The layer build: the final image above its eight Photoshop groups, from the original photograph to grain and finishing",
      ],
      "jpg",
    ),
    story: {
      overview:
        "Afterglow is a relighting study: take an ordinary, evenly lit studio portrait and give it the drama of a single practical light on a film set, built entirely in Photoshop.",
      challenge:
        "The original photograph is soft, frontal and neutral: a beige hat, a white shirt, a dark grey wall. Everything had to be rebuilt in post — the room, the light direction and the colour — while the face stayed believable and the skin stayed skin.",
      concept:
        "A door opens somewhere off camera and one thin beam of warm light falls across her. Inside the beam she is warm and present; outside it, she belongs to the cool blue night. Half revealed, half hidden.",
      edit:
        "The beam is placed just left of centre so it crosses the eye, the lips and the fingers in one vertical line, then runs down the shirt to the bottom of the frame. The teal glow behind the head and the vignette push all attention back into that line.",
      color:
        "Eight groups, built in order. A base correction with curves, cooler neutrals and a soft-light teal gradient map. A painted environment: a midnight blue base, cyan light behind the model, haze, dark edges and a floor fade. The beam itself is a masked warm-gel gradient map with its own curves, while outside it the subject is pushed to teal and darkened to low key, plus a glowing shaft with a hot core. Then orange spill and bloom, a teal rim light on the hair and shoulders, saturation control and eye clarity on the face, a 50 percent grey dodge-and-burn layer, a vignette, rich-black curves and 6 percent film grain.",
    },
  },
  {
    slug: "in-motion",
    title: "In Motion — Visual Study 001",
    subtitle: "The art of movement.",
    context: "Personal visual study in experimental art direction",
    date: "2026-11-27",
    categories: ["Poster & Print Design"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "A still image that feels like it is moving: a studio portrait turned into a burst of motion trails, fading echoes and light streaks on a molten orange ground, finished with a quiet Inter type lockup. Built in Photoshop from a single untouched photograph.",
    role: ["Art direction", "Poster design", "Photo manipulation", "Colour grading"],
    tools: ["Photoshop"],
    credits: [
      "Original photograph: Pexels #31530218",
      "Type: Inter",
      "Format: 1080 × 1350 (4:5 social poster)",
    ],
    media: design(
      "in-motion",
      {
        width: 1080,
        height: 1350,
        alt: "The In Motion poster: a woman in profile on a glowing orange-red background, her head and hair dissolving into horizontal motion trails and ghost echoes, above the words IN MOTION",
      },
      "The In Motion poster: a woman in profile dissolving into motion trails on a glowing orange background",
      [
        "Before and after: the untouched grey-backdrop studio photograph beside the finished orange In Motion poster",
        "Detail: the sharp profile of the face against the orange glow, with the motion trails pulling away behind her",
        "Detail: the fading echo ghosts and horizontal light streaks above the line The art of movement",
        "The layer build: the poster above its seven Photoshop groups — background, subject, motion trails, light effects, colour grading, typography and finishing",
      ],
      "jpg",
    ),
    story: {
      overview:
        "Visual Study 001 is a self-initiated experiment: how far can a single still photograph be pushed until it reads as movement, as time passing inside one frame?",
      challenge:
        "Start from a calm, evenly lit studio profile on a grey backdrop and make it feel fast, warm and cinematic without losing the face — the one part of the image that has to stay perfectly sharp.",
      concept:
        "An experiment in time, speed and identity. The face holds still while everything behind it smears into the past: the head leaves trails and echoes of itself across the frame, like a long exposure of a single turn.",
      edit:
        "The subject is cut out, mirrored to face into the frame and set right of centre, so the trails have the whole left side to travel across. The type is pushed to the edges: a hairline header, the IN MOTION title anchored at the foot and two small captions underneath.",
      motion:
        "Inter throughout: a huge, tightly set Inter Bold title against widely tracked Inter SemiBold labels, with hairline rules echoing the horizontal light streaks.",
      color:
        "The grey backdrop was replaced with a built background: a near-black base, an amber light behind the head and a deep red falling to the lower left. The motion is layered as four directional trails (35 to 260 px) and three echo ghosts that grow blurrier and fainter with distance, plus light streaks from a 420 px motion blur. A warm gradient map, curves, richer reds, an amber rim light on the hair, a vignette and 9 percent film grain tie it together.",
    },
  },
  {
    slug: "elorina-urban-collection",
    title: "Elorina — Urban Collection Poster",
    subtitle: "Say nothing. Wear everything.",
    context: "Concept campaign poster for Elorina, a fashion label",
    date: "2026-11-24",
    categories: ["Poster & Print Design"],
    kind: "design",
    format: "4:5",
    duration: 0,
    summary:
      "A campaign poster for the Elorina Urban Collection, Autumn-Winter 2026: a model in a red blazer stepping out of a black frame on raw concrete, set against a quiet column of editorial type. Designed and retouched in Photoshop at print resolution.",
    role: ["Art direction", "Poster & layout design", "Photo compositing", "Retouching & colour"],
    tools: ["Photoshop"],
    credits: [
      "Model photograph: Adobe Stock #410831670",
      "Type: Anton, Acumin Pro Extra Condensed, Segoe UI, Arial",
      "Print size: 2400 × 3000 px at 300 ppi (8 × 10 in)",
    ],
    media: design(
      "elorina-urban-collection",
      {
        width: 2400,
        height: 3000,
        alt: "The Elorina Urban Collection poster: a woman in a red blazer stepping out of a black frame on grey concrete, beside the line Say nothing. Wear everything. and the ELORINA wordmark",
      },
      "The Elorina poster: a woman in a red blazer breaking out of a black frame on grey concrete, with the ELORINA wordmark",
      [
        "Exploded view of the poster's four layer groups: concrete ground, black frame with light falloff, the model cut-out and the typography",
        "Detail: the model's head rising above the top edge of the frame, red lips and hands framing the face",
        "Detail: the type column, season label, divider and the condensed tagline above the ELORINA wordmark",
        "Detail: the ELORINA wordmark, the brand description with lime highlights and the blazer spilling past the frame edge",
      ],
    ),
    story: {
      overview:
        "A launch poster for N°01, the Autumn-Winter 2026 Urban Collection of Elorina, a concept fashion label. One image has to carry the brand's attitude: confidence that does not need to raise its voice.",
      challenge:
        "Make a single studio portrait feel like a campaign, not a stock photo with a logo on it, and give the brand line room to breathe on a portrait print format.",
      concept:
        "Say nothing. Wear everything. The model steps out of the frame — her head rises above its top edge and the blazer spills past its side — so the clothes literally refuse to stay inside the picture, while the type stays calm and quiet around her.",
      edit:
        "A strict two-column split. The framed portrait holds the left half; the right half is a single column of type hung from one margin: collection label, season line, a hairline divider, the tagline, then the wordmark and description anchored low. Generous empty concrete between them does the talking.",
      motion:
        "Anton for the ELORINA wordmark, Acumin Pro Extra Condensed Light for the tagline, widely tracked Arial for the season label and credit, and Segoe UI for the description, with key phrases picked out in the same soft lime as the season label.",
      color:
        "A cool concrete-grain ground, a black frame with a white keyline and a 70 percent studio light falloff, and multiply shadows under both the frame and the model so she sits physically in front of it. The red of the blazer and lips is the only saturated colour on the poster.",
    },
  },
  {
    slug: "kaelo-audio-hero",
    title: "KAELO Audio — Website Hero",
    subtitle: "Studio-grade sound. Built to disappear around you.",
    context: "Concept web design for KAELO, a fictional premium audio brand",
    date: "2026-11-23",
    categories: ["UI & Web Design"],
    kind: "design",
    format: "4:3",
    duration: 0,
    summary:
      "A website hero for KAELO, a concept premium headphone brand: chrome typography woven around a retouched portrait, frosted-glass UI cards and a champagne-gold accent system, designed in Photoshop for desktop and mobile.",
    role: ["Art direction", "Web & UI design", "Photo compositing", "Retouching & colour grade"],
    tools: ["Photoshop"],
    credits: [
      "KAELO is a fictional brand created for this concept",
      "Type: Gotham, Inter",
    ],
    media: design(
      "kaelo-audio-hero",
      {
        width: 1600,
        height: 1200,
        alt: "The KAELO website hero: SOUND in giant chrome letters with a woman in cream headphones between them, a Now Playing glass card, a noise-cancelling toggle card and gold Pre-order Now button on deep cobalt",
      },
      "The KAELO website hero on a soft cool backdrop: chrome SOUND lettering around a woman wearing cream KAELO headphones",
      [
        "The KAELO hero shown on desktop and mobile side by side, adapted for each screen",
        "Detail: the chrome SOUND letters passing behind and in front of the model",
        "Detail: the frosted-glass Now Playing card and the brushed-gold K monogram on the headphones",
        "Detail: the tagline, the Active Noise Cancelling card, the Pre-order Now and Listen to the sound buttons and feature chips",
      ],
    ),
    story: {
      overview:
        "A landing-page hero for KAELO, a concept premium headphone brand. One screen has to sell the product's promise — studio-grade sound that disappears around you — before the visitor scrolls.",
      challenge:
        "Make a product hero feel like a campaign image and still work as a real interface: clear navigation, a readable headline, two calls to action and the product's key features, all above the fold, on desktop and on mobile.",
      concept:
        "Sound you can see. The headline SOUND is set huge in chrome and the model sits inside it, so the word wraps around her the way the headphones do. Sound-wave rings radiate from the ear cup, and the interface floats on the image as frosted glass, as if it were part of the listening experience.",
      edit:
        "A two-column hero: brand, label, headline, tagline, calls to action and feature chips on the left; the portrait and live UI cards on the right. The Now Playing and Noise Cancelling cards bridge the two halves and lead the eye from the face to the buttons.",
      motion:
        "SOUND is set in Gotham Bold with a chrome sheen and a cool edge tint, with the model cut out using a Select Subject mask so the letters pass both behind and in front of her. The UI is set in Inter: glass cards built from a 30 px backdrop blur, an 8 percent white fill, a cobalt tint, an inner highlight and a one-pixel border, plus a gold progress bar, a play button and a live waveform.",
      sound:
        "The mobile version is recomposed rather than shrunk: the headline sits above the face, the noise-cancelling toggle becomes a single pill and the buttons go full width for thumbs — two separate PSDs from the same system.",
      color:
        "Deep cobalt fading to near-black, with a champagne bloom behind the head. The portrait was graded to match: a cobalt fill on the shadow side, a champagne rim light on hair, jaw and headphones, deep blacks and a subtle teal-orange split. Gold is reserved for actions — the pre-order button, the toggle, the progress bar and the brushed-gold K monogram on the ear cup.",
    },
  },
  {
    slug: "connected-travel-crm",
    title: "Connected Travel CRM",
    subtitle: "Stop connecting the dots. Build what connects them.",
    brand: "Codevibe",
    context: "Case-study reel for Codevibe",
    date: "2026-11-23",
    categories: ["SaaS & Product Videos", "Motion Graphics Design", "Social Media Videos"],
    format: "9:16",
    duration: 47,
    summary:
      "A 47-second vertical case-study reel for Codevibe: how a holiday travel company's CRM was connected to the nine tools its sales team already used, told through animated product UI.",
    role: ["Script", "UI design", "UI animation", "Motion design", "Sound design"],
    tools: ["Remotion", "React"],
    credits: [
      "Case study: Codevibe's connected travel CRM for a holiday travel company",
      "Music and sound effects: original, synthesised in code for this reel",
      "Voiceover: synthetic text-to-speech guide voice",
      "On-screen customer data is illustrative sample data, labelled as such in the video",
      "Logo: Codevibe's official mark",
    ],
    media: media("connected-travel-crm", "One customer. One connected system. — a CRM customer record linked to WhatsApp, telephony, Gemini, e-signature, payments, lead ads and travel tools", [
      "CHASE. over an e-signature request pending for six days and an inbox full of follow-ups",
      "Publish → Deliver. — an itinerary arriving on the customer's WhatsApp and by email",
      "Every call. More insight. — a call transcribed, translated, summarised and scored on an 11-point review",
      "Stop connecting the dots. Build what connects them. over a glowing teal line joining points",
    ]),
    story: {
      overview:
        "A case-study reel for Codevibe, a software studio. A holiday travel company's sales team was juggling nine separate tools for every enquiry; Codevibe connected them all to a single customer record inside its CRM. The reel tells that story in under a minute.",
      challenge:
        "Explain an integration project — WhatsApp, cloud telephony, AI call review, e-signature, two payment gateways, lead ads, a travel inventory API and file storage — to non-technical viewers, in vertical video, without showing a real customer's data.",
      concept:
        "Problem, then system. The reel opens on the friction — one enquiry, nine tools, a team chasing signatures and payments — then a single line sweeps through the noise and every tool snaps onto one customer record. From there each automation gets its own beat: publish → deliver, every call → more insight, pay → sign.",
      edit:
        "Six sections: the hook, the friction, the transformation, the product walkthrough, the value and the brand close. Each automation is shown as cause and effect, with the voiceover landing on the click, the message or the signature it describes.",
      motion:
        "Every visual is original UI animated in code — no stock footage. Windows stack and blur behind bold kinetic headlines, connector cards fly into orbit around the CRM record, an itinerary lands in a WhatsApp chat, a call waveform runs through transcribe, translate, summarise and score, and a payment triggers a contract that signs itself. The customer timeline then fills in, step by step, as the proof.",
      sound:
        "An original soundtrack and sound effects synthesised in code, with UI clicks, sends and confirmations placed on each action, under a synthetic text-to-speech guide voiceover.",
      color:
        "Deep navy with soft grid light so the white product UI pops, and Codevibe's teal reserved for the connected moments — the line, the links and the key words.",
    },
  },
  {
    slug: "type-is-power",
    title: "Type Is Power",
    subtitle: "Think beyond. Create. Disrupt. Make it move.",
    context: "Personal kinetic typography film",
    date: "2026-11-23",
    categories: ["Kinetic Typography", "Motion Graphics Design", "3D Animation"],
    format: "4:3",
    duration: 20,
    summary:
      "A 20-second kinetic typography film in 4:3: chrome and extruded 3D type that flips, shatters and reforms, cut to a cinematic trailer score — built entirely in code with Three.js and HTML.",
    role: ["Concept", "Typography", "3D type animation", "Motion design", "Sound design"],
    tools: ["Three.js", "HyperFrames"],
    credits: [
      "Music: “Brain Implant” by VasilYatsevich (Pixabay Content License)",
      "Sound effects: Universfield, BryanSantosBreton, DRAGON-STUDIO and lucadialessandro (Pixabay)",
      "Type: Archivo Black, Anton, Dela Gothic One, IBM Plex Mono",
    ],
    media: media("type-is-power", "TYPE IS POWER. in chrome 3D letters glowing white to violet on a deep blue-purple gradient", [
      "THINK BEYOND in chrome type, lit by a burst of light along a violet horizon line",
      "CREATE in extruded blue-violet 3D letters with a pink light ribbon passing through",
      "DISRUPT in magenta 3D type breaking into fragments between floating spheres and glass shapes",
      "MAKE IT MOVE set at an angle in an editorial grid with type-metric annotations, in a violet-to-blue gradient",
    ]),
    story: {
      overview:
        "A personal type study: five words, twenty seconds, and the idea that letters alone can carry a whole film. No footage, no logo — just type, light and rhythm.",
      challenge:
        "Make typography feel physical — heavy, reflective and three-dimensional — and still keep every word readable at speed, in a 4:3 frame.",
      concept:
        "A short manifesto that escalates. THINK BEYOND appears out of a line of light, CREATE builds itself, DISRUPT breaks apart, MAKE IT MOVE goes flat and editorial, and everything converges into the closing line: TYPE IS POWER.",
      edit:
        "Locked to a 100 BPM trailer cue with the first downbeat at 1.9 seconds. Five sections, each built around one hit — the chrome impact, the letter flips, the shatter and reform, the punch-in and the final light sweep before the fade to black.",
      motion:
        "A real-time Three.js stage renders chrome and extruded letters, light ribbons, spheres, glass and fragments. Every frame is a pure function of time, sampled 10 to 26 times per frame for true motion blur and lens depth of field, then finished with bloom, subtle chromatic aberration, grain and an ACES grade. The MAKE IT MOVE section switches to a flat editorial layout with Anton type-metric annotations.",
      sound:
        "“Brain Implant”, entered from its strongest section, with about twenty placed effects — booms, a braam, risers, swooshes and impacts — each tied to a specific hit, mixed to −14 LUFS.",
      color:
        "Deep blue and violet throughout, magenta and coral for DISRUPT, a hot orange-to-blue gradient for MAKE IT MOVE, and chrome white for the final line.",
    },
  },
  {
    slug: "codevibe-your-idea-built",
    title: "Your Idea. Built.",
    subtitle: "Real products. Real reviews. Thirty seconds.",
    brand: "Codevibe",
    context: "Showcase reel for Codevibe",
    date: "2026-11-23",
    categories: ["Motion Graphics Design", "SaaS & Product Videos", "Social Media Videos", "3D Animation"],
    format: "9:16",
    duration: 30,
    summary:
      "A 30-second vertical showcase reel for Codevibe: five live client products spin through a 3D laptop-and-phone rig, followed by real Google reviews, the studio's numbers and a call to action.",
    role: ["Concept & script", "Motion design", "3D device animation", "UI animation", "Original soundtrack"],
    tools: ["After Effects"],
    credits: [
      "Soundtrack: original, synthesised for this reel (118 BPM)",
      "Screens: Codevibe's live client products — Utazzo Holidays, Fix Departures, TOALT, reelrr and TrueFareTrip",
      "Reviews: quoted from Codevibe's Google reviews",
      "Type: Space Grotesk, Inter, JetBrains Mono",
      "Logo: Codevibe's official mark, rebuilt from its exact vector geometry",
    ],
    media: media("codevibe-your-idea-built", "A 3D laptop and phone showing the Utazzo Holidays site, with a label card reading Travel platform rebuild and 100K+ travellers served", [
      "Your idea. Built. — bold navy type with Built. inside a glossy blue pill",
      "The TOALT website on a laptop and phone, labelled Website + CRM, with glossy app icons orbiting",
      "What our clients say — three five-star Google review cards from the founders of reelrr, TOALT and Utazzo Holidays",
      "The Codevibe logo on navy with Code that Moves Business Forward and a Book a free call button being clicked",
    ]),
    story: {
      overview:
        "A short showcase reel for Codevibe, a software studio. Its job is simple: prove the work. In 30 seconds it shows five products the studio actually shipped, what their founders said about it, and how to get in touch.",
      challenge:
        "Fit a portfolio, social proof and a call to action into one vertical reel that reads on mute — without it turning into a slideshow of screenshots.",
      concept:
        "Open with the promise — “Your idea. Built.” — then keep the products in one continuous 3D scene. A laptop and a phone hold the stage while each client's site takes its turn, so the reel feels like one move rather than five cuts. Reviews and numbers follow as proof, and the end card turns it into an action.",
      edit:
        "Six beats on a 118 BPM grid: the hook, the logo build, Our Work (five products, about two seconds each), Google reviews, numbers and the end card. Every scene change lands on a downbeat.",
      motion:
        "The hook's words rise in one by one and “Built.” fills a pill that grows from a circle, with a gloss band sweeping across it. In the work scene the phone makes a full turn at each project boundary and its screen switches while it is edge-on, under a slow 3D camera with depth of field, orbiting glossy icon tiles and label cards. Review cards stack upward in 3D, counters and bars spring up, and a cursor clicks “Book a free call” with a ripple. Built natively in After Effects from a single script, with every curve baked per frame.",
      sound:
        "An original 118 BPM soundtrack synthesised in code — kick, claps, bass, pads and hats — with a riser into the logo, a whoosh on each phone spin, a soft tick per review card and a click on the final button.",
      color:
        "A bright off-white stage with drifting blue and teal light, thin glowing arcs in the Codevibe palette, and a navy end card so the call to action lands with contrast.",
    },
  },
  {
    slug: "codevibe-brief-to-live",
    title: "From Brief to Live",
    subtitle: "Code that moves business forward.",
    brand: "Codevibe",
    context: "Process reel for Codevibe",
    date: "2026-11-22",
    categories: ["Motion Graphics Design", "SaaS & Product Videos", "Social Media Videos"],
    format: "9:16",
    duration: 22,
    summary:
      "A 22-second vertical reel for Codevibe that answers a client's first question — “How long will it take?” — by showing a travel-booking app go from brief to live, screen by screen.",
    role: ["Concept & script", "UI design", "UI animation", "Motion design", "Original soundtrack"],
    tools: ["After Effects"],
    credits: [
      "Soundtrack: original, synthesised for this reel (120 BPM)",
      "Type: Space Grotesk, Inter, JetBrains Mono",
      "Logo: Codevibe's official mark, rebuilt from its exact vector geometry",
    ],
    media: media("codevibe-brief-to-live", "A phone showing a Bali booking calendar under a teal Build label, with feature tags floating around it", [
      "A client message bubble asking: We need an app. How long will it take?",
      "One idea. Every screen. — the same travel brand on a laptop, a phone and a tablet",
      "You’re live. above a deploy-to-production panel at 100 percent: tests passed, build complete, deployed",
      "The Codevibe logo with Code that Moves Business Forward and a Start your project button",
    ]),
    story: {
      overview:
        "A short process reel for Codevibe, a software studio. Instead of listing services, it answers the question every client asks first — how long will it take? — by showing one app being made, from the brief to launch day.",
      challenge:
        "Show an entire product build — scoping, code, design, testing and deployment — in 22 seconds of vertical video, clearly enough to follow on mute.",
      concept:
        "Tell it as one project. A client's message turns into a brief (“A booking app for my travel business”), the code starts, and the app assembles itself through four steps — Design, Build, Test, Ship — before it goes live on every screen.",
      edit:
        "A chat-style hook, the brief, a four-step build where the phone swipes between the home, booking, payment and admin screens, a multi-device moment, the deploy and the brand end card — all on a 120 BPM grid.",
      motion:
        "Every interface element is drawn first as a thin wireframe and then floods into the real UI. The calendar range snaps on, payment fields type themselves, admin numbers count up and bars spring into place. Feature tags orbit the phone, the deploy bar runs to 100 percent, and the Codevibe mark is rebuilt stroke by stroke from its official geometry. Built natively in After Effects from a single script, with every curve baked per frame.",
      sound:
        "An original 120 BPM soundtrack synthesised in code — kick, bass, pads and hats — with UI clicks, ticks and blips placed on every tap, keystroke and confirmation.",
      color:
        "Codevibe navy and deep teal for the opening and the end card, a clean off-white workspace for the build, and the brand's blue and teal reserved for actions and key words.",
    },
  },
  {
    slug: "codevibe-chaos-to-clarity",
    title: "Chaos to Clarity",
    subtitle: "Less complexity. More possibilities.",
    brand: "Codevibe",
    context: "Brand reel for Codevibe",
    date: "2026-11-16",
    categories: ["Motion Graphics Design", "Kinetic Typography", "Brand Films", "Social Media Videos"],
    format: "9:16",
    duration: 30,
    summary:
      "A 30-second vertical brand reel for Codevibe that turns a wall of noise into order: kinetic type, morphing shapes and a 3D editorial layout, built natively in After Effects.",
    role: ["Concept", "Motion design", "Kinetic typography", "Logo animation", "Sound design"],
    tools: ["After Effects"],
    credits: [
      "Music: “Hybrid Clock” (Pixabay Content License)",
      "Sound effects: Mixkit free library",
      "Type: Anton, Inter, JetBrains Mono",
    ],
    media: media("codevibe-chaos-to-clarity", "LESS COMPLEXITY. MORE POSSIBILITIES. set in an editorial grid on cream, with MORE in a violet gradient", [
      "TOO MANY IDEAS. in boxed headlines over a storm of shapes, words and colour",
      "A clean modular grid of icons and tags building as the chaos resolves into order",
      "Glowing blocks morphing into an AI network under DESIGNED WITH PURPOSE. and ENGINEERED TO SCALE.",
      "The Codevibe logo glowing on a deep violet gradient",
    ]),
    story: {
      overview:
        "A vertical brand reel for Codevibe, a software studio, built around one promise: they take the chaos of building a digital product and turn it into clarity.",
      challenge:
        "Say what a full-service tech studio does — web, apps, AI and cloud — in 30 seconds of silent-friendly vertical video, with no footage, no voiceover and no screen recordings.",
      concept:
        "Show the feeling before the service. The reel opens on overload — too many ideas, one big challenge — then a single orange catalyst snaps everything into a modular grid. From there the film stays ordered: engineering, impact and finally the brand.",
      edit:
        "Four movements joined by match cuts: Chaos to Clarity, The Engineering, The Impact and The Brand Reveal. Every transition hands one shape or word to the next scene, so the 30 seconds play as a single move.",
      motion:
        "Around 124 shapes and words fly on a camera rig for the chaos, with boxed headlines, an invert-flash freeze and trim-path grids. Sixteen blocks morph from a web page to a browser, a phone, an AI network, a cloud grid and a UI layout. The impact scene uses a 3D camera with per-letter flips, and the exact Codevibe vector logo resolves with a light sweep.",
      sound:
        "“Hybrid Clock” entered from its strongest section, with around 40 placed sound effects — one per cue — for impacts, snaps, whooshes and the logo hit.",
      color:
        "Cream paper, ink black, violet-to-blue gradients and one orange accent reserved for the catalyst. Codevibe's own blue carries the logo.",
    },
  },
  {
    slug: "halcyon-saas-launch",
    title: "Halcyon SaaS Launch Film",
    subtitle: "Designed to move business forward.",
    context: "Spec launch film for Halcyon, a concept analytics SaaS",
    date: "2026-11-06",
    categories: ["SaaS & Product Videos", "Motion Graphics Design"],
    format: "4:3",
    duration: 30,
    summary:
      "A 30-second SaaS product launch film for Halcyon, a concept analytics dashboard: animated product UI, feature callouts and a premium dark look in 4:3.",
    role: ["Concept & script", "UI design", "UI animation", "Motion design", "Sound design"],
    tools: [],
    credits: ["Halcyon and its interface are original concept designs", "Music: royalty-free licensed track"],
    media: media("halcyon-saas-launch", "The Halcyon dashboard surrounded by floating cards for live visitors, a 94 health score and a completed workflow", [
      "The Halcyon overview dashboard with revenue, active users, conversion and a daily revenue chart",
      "A cursor hovering the revenue chart to reveal a $106.4K tooltip",
      "Busywork, automated. beside a weekly revenue sync workflow ticking through its steps",
      "The end line DESIGNED TO MOVE BUSINESS FORWARD. above the Halcyon logo",
    ]),
    story: {
      overview:
        "A launch film for a SaaS analytics product: show what it does, prove it with the interface, and end on a line people remember — all in 30 seconds.",
      challenge:
        "Dashboards are dense and static. The film had to make one feel alive and easy to understand at a glance, without a voiceover.",
      concept:
        "A dark, premium product world. A glass panel opens into the product, the dashboard comes to life, and three features — the overview, automated workflows and performance insights — each get their own beat before everything comes together.",
      edit:
        "Hook, product reveal, three feature chapters with a progress indicator, a hero composition and the end card. Each chapter is a short line of copy plus the UI that proves it.",
      motion:
        "Numbers count up, the revenue chart draws on and a cursor scrubs it for a live tooltip. Workflow steps tick off one by one, the health score ring fills, and the final shot floats the dashboard in 3D with live cards orbiting around it.",
      sound:
        "A music bed edited to the chapters, with interface sounds on counts, clicks and confirmations.",
      color:
        "Near-black navy with soft blue light, glass panels and a single indigo-to-violet gradient for the key words and the logo.",
    },
  },
  {
    slug: "quietest-person-wins",
    title: "Why the Quietest Person Wins",
    subtitle: "A mixed-media video essay.",
    context: "Self-initiated video essay",
    date: "2026-11-21",
    categories: ["Video Essays", "Motion Graphics Design", "Cinematic Storytelling"],
    format: "16:9",
    duration: 45,
    summary:
      "A 45-second mixed-media video essay on quiet confidence: marble statues, a stop-motion paper collage and VHS tape, cut to a narrated voice.",
    role: ["Concept & script", "Editing", "Collage & motion design", "VHS effects", "Sound design"],
    tools: ["After Effects"],
    credits: [
      "Images: Pixabay (Pixabay Content License)",
      "Music: “Our Story In The Past (Sad Piano)” by leberch (Pixabay)",
      "Sound effects: Pixabay",
      "Voiceover: synthetic voice (Kokoro)",
      "Type: Playfair Display, Cormorant Garamond, Pinyon Script, VCR OSD Mono",
    ],
    media: media("quietest-person-wins", "A torn paper title card reading Why Quiet People Win, with Win circled in red marker, among taped statue polaroids", [
      "A black-and-white marble face in deep black, captioned Have you ever noticed…",
      "Seven silhouettes on a pink VHS grid with the centre one lit, under the loudest person in the room…",
      "They observe. highlighted on the VHS grid with a live REC timecode",
      "A draped marble bust beside the line Confidence doesn't need an audience.",
    ]),
    story: {
      overview:
        "A short video essay — the format of YouTube's commentary and self-improvement channels — on one idea: the quietest person in the room is often the most powerful. Built to hold attention for 45 seconds on narration, type and texture alone.",
      challenge:
        "No footage and no presenter. A handful of still images, one voice and some type had to carry a full argument, and feel cinematic rather than like a slideshow.",
      concept:
        "Three visual worlds, each with its own job. Marble statues in black space carry the big, timeless statements. A pink VHS grid plays the noisy, modern world of the loudest person in the room. A cream paper collage — torn cards, polaroids and red tape — holds the title and the ending.",
      edit:
        "Cut to the voice: hook on a marble face, the question on VHS, the title slapped onto paper, three quiet verbs — they listen, they observe, they choose their words — then a held statue for the payoff line before the collage returns to close. The music drops out for a beat just before the final word.",
      motion:
        "The collage moves at a 12 fps stop-motion rate, and a red marker circle draws around “Win”. The VHS world has real per-channel chromatic aberration, scanlines, a tracking band and a tape-stop between worlds. The statues drift and push in slowly while the quote reveals word by word in sync with the voice. Film grain and a soft vignette sit over everything.",
      sound:
        "A slow piano bed ducked under the narration, with shutter clicks for the silhouettes, paper rustles and tape rips for the collage, VHS rewind and glitch effects, whooshes, sub hits and a rain bed for the final line. Mastered to −14 LUFS.",
      color:
        "Three palettes: cream paper #EFE9DF with burgundy #7A1F2B, blush VHS pink #E58FB0 and pure black-and-white marble.",
    },
  },
  {
    slug: "atlas-dashboard-film",
    title: "Atlas Dashboard Film",
    subtitle: "The world, at a glance.",
    brand: "Codevibe",
    context: "Product film for Codevibe's Atlas dashboard",
    date: "2026-11-20",
    categories: ["Motion Graphics Design", "SaaS & Product Videos"],
    format: "4:3",
    duration: 45,
    summary:
      "A 45-second product film for Atlas, a travel-operations dashboard built by Codevibe: one 3D camera travels across the real interface while every number, chart and row comes to life.",
    role: ["Motion design", "UI animation", "3D camera", "Sound design"],
    tools: ["After Effects"],
    credits: [
      "Interface: the live Atlas showcase on codevibe.in, animated from real captures",
      "Music: “Product Tech” by The_Mountain (Pixabay Content License)",
      "Sound effects: Pixabay (Pixabay Content License)",
      "Figures are the product's illustrative sample data",
    ],
    media: media("atlas-dashboard-film", "The Atlas Journey Pulse timeline with 17 November selected above a list of upcoming trips", [
      "MEET ATLAS beside the dashboard assembling from skeleton blocks",
      "The Confirmed bookings card lifted out of the dashboard as its number counts up",
      "South Iceland expanded from the destination card to full frame",
      "The ATLAS end card: The world, at a glance, designed and maintained by Codevibe",
    ]),
    story: {
      overview:
        "A product film for Atlas, the travel-operations dashboard Codevibe designed and built. Its job: show a travel business everything Atlas gives them — journeys, bookings, travellers and revenue — in under a minute, on the real product.",
      challenge:
        "A dense desktop dashboard has to read clearly in a 45-second film, and nothing could be faked: every interface pixel had to be the real product, yet still feel alive.",
      concept:
        "Treat the dashboard as a world to fly through. The page assembles itself, then one camera tours it in reading order — greeting, KPIs, Journey Pulse, destinations, activity and bookings — before pulling back to show it all at once: the world, at a glance.",
      edit:
        "Six movements over 45 seconds: assembly, arrival, the four KPI cards, the 14-day Journey Pulse, the South Iceland spotlight and the Europe filter, then activity and bookings. Short captions — “Every number tells a story.”, “Every departure. Every detail.” — keep it readable on mute.",
      motion:
        "Every section is a 3D layer at its true position on the page, so a single camera can travel, push in and pull back with real depth. KPI cards lift in 2.5D and count up, sparklines and bars grow back out of the real pixels, rows take the product's actual hover state and the Europe tab shows its real filtered view. Built with native After Effects tools only.",
      sound:
        "“Product Tech” cut so its groove lands on the dashboard reveal and its outro carries the logo, with a 69-cue sheet of interface sounds placed on every count, click and ping. Mastered to −14 LUFS.",
      color:
        "The product's own off-white canvas, navy and Codevibe blue, framed by a deep navy reveal at the end. Re-framed shot by shot for 4:3 so every focused component stays whole.",
    },
  },
  {
    slug: "saas-explainer",
    title: "SaaS Explainer Video",
    subtitle: "From talk to tasks. Automatically.",
    context: "Spec launch film for Driftly, a concept SaaS",
    date: "2026-11-11",
    categories: ["SaaS & Product Videos", "Motion Graphics Design", "Kinetic Typography"],
    format: "16:9",
    duration: 30,
    summary:
      "A 30-second SaaS explainer for Driftly, a concept app that turns meetings into shipped tasks: kinetic type, dark glass UI and one unbroken chain of motion at 60 fps.",
    role: ["Concept & script", "UI design", "UI animation", "Kinetic typography", "Sound design"],
    tools: [],
    credits: [
      "Music: “Product Tech” by The_Mountain (Pixabay Content License)",
      "Type: Inter, JetBrains Mono",
      "Driftly and its interface are original concept designs",
    ],
    media: media("saas-explainer", "The Driftly board with five tasks in Done and a Sprint shipped toast, above the line Ships while you sleep", [
      "Where did the decisions go? over a pile of chat messages, notes and notifications",
      "The Driftly wordmark with the line From talk to tasks. Automatically.",
      "A meeting transcript where highlighted sentences lift out into task cards, captioned Captures every decision",
      "The Driftly wordmark above Join the waitlist, with task cards orbiting around it",
    ]),
    story: {
      overview:
        "A launch explainer for a SaaS product that listens to your meetings and turns what was said into assigned, finished tasks. Built to stop a muted scroll and make one idea stick: meetings became shipped tasks.",
      challenge:
        "Explain an AI workflow product in 30 seconds without a voiceover — problem, product, proof and call to action — while every line stays readable on mute.",
      concept:
        "One object carries the whole film. A point becomes the dot of the i in Driftly, the wordmark docks into the app's window bar, transcript sentences lift out and become task cards, the “Sprint shipped” toast stretches into a baseline rule, and that rule becomes the call-to-action button.",
      edit:
        "Problem first: “You had 14 meetings this week”, then 34 messages and notifications pile in until the screen freezes on “Where did the decisions go?” Everything collapses into a single point, the product reveals itself, and the board plays out To do, Doing, Done before “Less meetings. Less chasing. More shipping.” The last frame flows back into the first, so it loops.",
      motion:
        "Rendered at 60 fps. Type and UI settle on a soft ease-out with 25–30 ms character staggers, exits run faster than entrances, and the UI rig tilts slightly in 3D with blurred far layers for depth. No bounce on interface elements, so it feels like a real product.",
      sound:
        "“Product Tech” placed so its full section enters on the product reveal, with interface foley — clicks, keys, pops, whooshes and a sub hit — on the picture. Loudness-normalised for social.",
      color:
        "Near-black ground with fine grain and a vignette, off-white type and dark glass UI. A single violet-to-cyan gradient is reserved for the words that matter — 14, decisions, tasks and More shipping — and for the button.",
    },
  },
  {
    slug: "product-launch-ui",
    title: "Apple-Style UI Animation and Kinetic Typography",
    subtitle: "Product launch video for apps and SaaS.",
    seoTitle: "Apple-Style UI Animation and Kinetic Typography | Product Launch Video for Apps and SaaS",
    context: "Self-initiated product launch film",
    date: "2026-11-11",
    categories: ["SaaS & Product Videos", "Motion Graphics Design", "Kinetic Typography"],
    format: "4:3",
    duration: 30,
    summary:
      "A 30-second product launch film in a clean, Apple-style language: animated app UI and kinetic typography on bold colour fields, cut to a 120 BPM beat at 60 fps.",
    role: ["Concept & script", "UI animation", "Kinetic typography", "Motion design", "Sound design"],
    tools: [],
    credits: [
      "Music: “Fun Pop Music” by ViacheslavStarostin (Pixabay Content License)",
      "Type: Inter",
      "All interface elements are original — no real app icons, logos or brand names",
    ],
    media: media("product-launch-ui", "A grid of glossy app icons on a mint field above the word launches.", [
      "A phone screen with icons, toggles and a slider coming to life above the line until it moves.",
      "A growth chart drawing upwards on a white card above the word onboarding.",
      "A row of five orange toggles switching on above app store previews.",
      "A chat thread: hey, can you make one of these for us? answered with yes. let's talk.",
    ]),
    story: {
      overview:
        "A launch-style film that sells one idea to product teams: a great app deserves to move. It works as a portfolio piece and as a template for app, feature and SaaS launch videos.",
      challenge:
        "Thirty seconds, no footage and no voiceover. The interface and the words had to do all of the selling — and stay readable on a phone in a muted autoplay feed.",
      concept:
        "Problem, snap, proof, promise, call to action. A flat, static screen that nobody remembers snaps alive, the same motion powers launches, onboarding, feature drops and app store previews, and the film closes on a conversation with the viewer: “hey, can you make one of these for us?” — “yes. let's talk.”",
      edit:
        "Cut to a 120 BPM grid, so every scene change lands on the half-second beat. The showcase runs 1.5-second beats that tighten to 1-second beats, and the film loops seamlessly back to its first frame.",
      motion:
        "Rendered at 60 fps for smooth interface motion. Type and cards settle on a soft ease-out, while icons, toggles, chat bubbles and the dynamic-island pill get a small spring overshoot. Every colour change is carried by something on screen — a full stop, a tap ripple, an icon, a chart's end point or a chat bubble — so no cut feels like a cut.",
      sound:
        "A bright pop track slowed from 123 to 120 BPM to lock to the edit, with taps, clicks, pops, whooshes and a notification placed on the picture. Mastered to −14 LUFS for social.",
      color:
        "One flat colour field per scene — blue, coral, yellow, mint, violet and tangerine — with white or near-black Inter ExtraBold at tight tracking. No gradients behind the type; depth comes from soft shadows and blurred drifting icons.",
    },
  },
  {
    slug: "cellular-genesis",
    title: "Cellular Genesis",
    subtitle: "A scroll-driven 3D hero for a biotech brand.",
    context: "3D concept study",
    date: "2026-10-31",
    categories: ["3D Animation", "Motion Graphics Design"],
    format: "16:9",
    duration: 6.7,
    summary:
      "A fully procedural Blender study for a regenerative-medicine website: 160 rendered frames that play as you scroll — forwards and back.",
    role: ["3D modelling", "Look development", "Lighting", "Animation", "Scroll integration"],
    tools: ["Blender 5.2", "EEVEE"],
    credits: ["Concept study — the cell, molecules and fibres are stylised, not a medical illustration"],
    media: media("cellular-genesis", "Luminous cells joined by glowing fibres against dark space, from the Cellular Genesis 3D study", [
      "A single translucent cell with a warm glowing nucleus, at rest in dark space",
      "Satellite cells appearing around the central cell as particles drift outward",
      "The camera close to the membrane, organelles turning around the bright nucleus",
      "The camera pulled back to a network of cells and fibres, leaving dark space below",
    ]),
    scrollSequence: {
      dir: "/media/cellular-genesis/frames",
      prefix: "f_",
      digits: 3,
      ext: "webp",
      count: 160,
      phases: [
        { end: 40, label: "I · Introduction", title: "A single cell, at rest", body: "The cell breathes slowly — centred for a headline or a portrait." },
        { end: 80, label: "II · Emergence", title: "Life begins to gather", body: "Particles expand outward and satellite cells appear around the centre." },
        { end: 125, label: "III · Immersion", title: "Inside the network", body: "Fibres connect the cells while the camera skims the membrane." },
        { end: 160, label: "IV · Transition", title: "Resolve, then make room", body: "The camera pulls back and leaves dark space for the next section." },
      ],
    },
    story: {
      overview:
        "A 3D hero for the language of a longevity and regenerative-medicine brand: translucent membranes, a warm nucleus, satellite cells and fibres that grow into a network.",
      challenge:
        "Scroll-driven heroes need every frame to read in both directions and survive any screen. The animation had to work as a film and as 160 still frames chosen by the visitor's scroll position.",
      concept:
        "Four phases on one camera move — introduction, emergence, immersion, transition — ending in dark negative space so the page's next section can follow naturally.",
      edit:
        "160 frames at 24 fps (6.7 s of source). Phases are timed to frame ranges so the copy on the page can change exactly with the picture.",
      motion:
        "A fully procedural Blender scene: noise-displaced membranes that breathe, three depth layers of particles for parallax, satellite cells and fibres that grow along curves.",
      color:
        "Emissive x-ray membranes, a coral nucleus and teal accents, finished with compositor bloom and an AgX grade. Web frames are 1600 × 900 WebP, 5.4 MB for the whole sequence.",
    },
  },
  {
    slug: "the-art-of-movement",
    title: "The Art of Movement",
    subtitle: "Make every frame matter.",
    context: "Self-initiated typography film",
    date: "2026-10-30",
    categories: ["Kinetic Typography", "Motion Graphics Design", "3D Animation"],
    format: "4:3",
    duration: 40,
    summary:
      "A 40-second typography film in a Swiss editorial style — two grounds, two accent colours and one idea, cut to a 120 BPM grid.",
    role: ["Concept", "Kinetic typography", "3D type", "Motion design", "Sound design"],
    tools: [],
    credits: ["Score: original, synthesised", "Impacts and whooshes: Pixabay (Pixabay Content License)", "Type: Inter, League Gothic, Helvetica Bold"],
    media: media("the-art-of-movement", "Extruded 3D letters reading BEYOND THE FRAME inside a cobalt rectangle, reflected on a black floor", [
      "STARTS WITH AN IDEA. in white type on black, the full stop in lime",
      "REDEFINE. in condensed type on paper, with RE set in cobalt",
      "DESIGN IS HOW IDEAS on a drawn grid beside a cobalt column holding a lime dot",
      "The closing line THE ART OF MOVEMENT. under MAKE EVERY FRAME MATTER.",
    ]),
    story: {
      overview:
        "A short film made to prove one thing to a creative director: control of type, time and space — and to leave them remembering the last line.",
      challenge:
        "No footage, no product, no voiceover. Forty seconds of words have to carry the whole film, and every move has to feel designed rather than decorated.",
      concept:
        "Swiss editorial print, not a screen. Two grounds — night and paper — and two accents with strict jobs: lime is only ever the idea, cobalt is only ever structure. A single white dot opens the film and returns as every lime full stop.",
      edit:
        "Six scenes on a 120 BPM grid, every cut on a beat: an idea, a run of verbs, a 3D interlude, four principles, a thesis line and a finale that lands on the last impact and holds.",
      motion:
        "Letter staggers of one to two frames, whip-pans, split-screen converges and slit masks. The middle scene is real 3D — extruded, bevelled type lit warm with a cobalt rim and a mirror floor, while the camera threads a corridor of letters.",
      sound:
        "An original synthesised score — kick, sub, drones, mechanical ticks, risers and glitches — with each hit placed one frame after the picture. Mastered to −14 LUFS.",
      color:
        "Black #080808 and paper #F3F0E8, with lime #C8FF32 and cobalt #244BFF used sparingly. No glows, no gradients, no bloom.",
    },
  },
  {
    slug: "own-the-elements",
    title: "Own the Elements",
    subtitle: "Not just outerwear. An attitude.",
    context: "Spec campaign — women's outerwear",
    date: "2026-10-24",
    categories: ["Brand Films", "Social Media Videos", "Cinematic Storytelling", "Motion Graphics Design"],
    format: "9:16",
    duration: 35,
    summary:
      "A 35-second outerwear campaign for Instagram, cut from 18 unrelated stock clips into one look — with the untouched raw footage shown side by side.",
    role: ["Creative direction", "Editing", "Color grading", "Motion design", "Sound design"],
    tools: [],
    credits: [
      "Footage: licensed stock (Pexels), 18 clips from different shoots",
      "Music: “Cat Walk” (Mixkit)",
      "Sound effects: Freesound (CC0)",
    ],
    media: media("own-the-elements", "A woman in a black wool coat and turtleneck, the final look of the Own the Elements campaign", [
      "A woman in a green trench walking under an umbrella beneath the title Built to Stand Out",
      "A woman in a long leather coat walking across a city square, titled The Leather",
      "A man in a teal puffer jacket at night pulling the collar over his mouth, titled The Puffer",
      "A freeze-frame of a twirl with the words Your Style layered behind her",
    ]),
    breakdown: breakdown("own-the-elements", ownTheElements, [
      { value: "127", label: "BPM cut grid" },
    ]),
    story: {
      overview:
        "A spec campaign for a women's outerwear label: four key pieces, one attitude, built for a vertical feed. The brand name is left as a placeholder for the client.",
      challenge:
        "The footage came from different shoots and cameras — 25, 30, 50 and 60 fps, mixed light, mixed colour. It had to feel like one campaign shot on one day.",
      concept:
        "Weather as a stage. Wind, rain, night and city light become the backdrop for a collection that's built for all of it: the trench, the leather, the wool, the puffer — and the woman wearing them.",
      edit:
        "Every cut sits on a 127 BPM grid. The track starts mid-song so its drop lands exactly 3 seconds in; scenes then change on bar lines and speed ramps slow each stride on the beat.",
      motion:
        "Editorial serif titles, lookbook cards for each piece, whip-in transitions and a freeze-frame where the subject is cut out of a 4K frame so the type can sit between her and the background.",
      sound:
        "“Cat Walk” edited to the picture, layered with fabric, leather, zip, heel and camera-shutter effects so each look has its own texture.",
      color:
        "Each shot graded to match the others first, then a shared campaign finish — deeper contrast and slightly restrained saturation for a premium, editorial feel.",
    },
  },
  {
    slug: "myaicademy-promo",
    title: "Personalised AI Learning for Every Role",
    subtitle: "Most AI courses are out of date.",
    brand: "myAIcademy",
    context: "Promo for myAIcademy",
    date: "2026-10-27",
    categories: ["SaaS & Product Videos", "Motion Graphics Design", "Social Media Videos"],
    format: "9:16",
    duration: 120.5,
    summary:
      "A two-minute founder-led promo for myAIcademy: a talking-head edit turned into a product story with kinetic captions, UI cards and data graphics.",
    role: ["Motion graphics", "Kinetic captions", "UI animation", "Reframing"],
    tools: [],
    credits: ["Talking-head footage supplied for the project"],
    media: media("myaicademy-promo", "Malika, founder and CEO of myAIcademy, with her name lower-third and an animated caption", [
      "Notification cards reading Workflow changed again and New AI model released above the presenter",
      "A Canva tool card with an animated toolbar under the line The tools people actually use",
      "A ring counter counting up the course refresh cycle beside the presenter",
      "A big-number graphic reading 100 million people AI fluent, with a By 2030 pill",
    ]),
    breakdown: breakdown("myaicademy-promo", myAIcademy),
    story: {
      overview:
        "A vertical promo where the founder explains, in her own words, why most AI courses go stale — and how myAIcademy keeps learning personal and current.",
      challenge:
        "Two minutes of one person talking is a long time on a feed. The edit had to keep attention second by second without ever pulling focus from the speaker.",
      concept:
        "Turn the talk into a product. Six numbered chapters — the problem, the next step, how it works, always current, learn and get certified, the mission — each with its own visual system.",
      edit:
        "Punch-in reframes tighten the vertical frame and change the rhythm between thoughts; chapter tags and a brand pill keep viewers oriented all the way to the app end card.",
      motion:
        "Word-by-word captions with highlighted key terms, a name lower-third, notification stacks, tool cards, ring counters, a data line and a closing end card with store badges.",
    },
  },
  {
    slug: "toalt-travel-beyond-the-brochure",
    title: "Travel Beyond the Brochure",
    subtitle: "Arrive solo. Leave with a crew.",
    brand: "TOALT",
    context: "Brand film for TOALT",
    date: "2026-10-18",
    categories: ["Brand Films", "Travel Films", "Cinematic Storytelling"],
    format: "16:9",
    duration: 37,
    summary:
      "A 37-second brand film for TOALT that follows one idea — you can travel alone and still come home with a crew.",
    role: ["Editing", "Story structure", "Typography", "Sound design", "Color grading"],
    tools: [],
    credits: ["Footage: licensed stock", "Music: “Safar” by Bayaan & Sherazam (supplied by the client)"],
    media: media("toalt-brand-film", "Aerial shot of a lone vehicle on the road through Zanskar Valley, Ladakh, from the TOALT brand film", [
      "Aerial view of the Nine Arch Bridge in Ella, Sri Lanka, surrounded by jungle",
      "A polaroid frame titled the table of strangers over an outdoor group dinner",
      "Friends laughing in a convertible on an open road",
      "Silhouetted travellers at sunset under the title Arrive solo, leave with a crew",
    ]),
    story: {
      overview:
        "TOALT runs group trips for people who travel solo. The film had to make that promise feel real in under 40 seconds.",
      challenge:
        "Show a journey from stranger to friend without dialogue, using footage from different places and people, and keep it unmistakably on-brand.",
      concept:
        "A three-act arc — alone, together, a crew — carried by TOALT's own lines: “You don't need someone to go with.” “Strangers today.” “The table of strangers.”",
      edit:
        "Every shot holds for at least two beats so the destinations can breathe. Location tags pin each place — Zanskar Valley, Nine Arch Bridge — to the map.",
      motion:
        "Brand typography in three voices: serif italics for feeling, handwritten notes for warmth, and a bold sans for the payoff line and logo lock.",
      sound:
        "The client's chosen track, re-edited so the full band enters on “Arrive solo” and the final hit lands exactly on the logo.",
      color:
        "Per-shot matching from measured shot statistics, then a filmic S-curve, split toning, halation and grain to unify stock from many sources.",
    },
  },
  {
    slug: "stop-scrolling",
    title: "Stop Scrolling.",
    subtitle: "Your brand. Unmissable.",
    context: "Self-initiated typography film",
    date: "2026-10-22",
    categories: ["Kinetic Typography", "Social Media Videos", "Motion Graphics Design"],
    format: "16:9",
    duration: 21,
    summary:
      "A 21-second kinetic typography film built for the X timeline — no footage, just words that refuse to be scrolled past.",
    role: ["Concept", "Typography", "Motion design", "Sound design"],
    tools: [],
    credits: ["Music: “Cyberpunk City” (Mixkit)", "Impacts: custom-designed"],
    media: media("kinetic-type-film", "The words YOUR BRAND. UNMISSABLE. in heavy white condensed type with orange full stops", [
      "ORDINARY IS INVISIBLE, with the last word dissolving as it is typed",
      "MAKE IT BOLD rendered as extruded three-dimensional letters",
      "KINETIC TYPOGRAPHY set large over a field of repeating smaller words",
      "The word VISUAL being cut apart inside an orange outline frame",
    ]),
    story: {
      overview: "A typography-only film designed to stop a thumb mid-scroll on X.",
      challenge:
        "Hold attention for 21 seconds with no footage, no people and no product — only type, timing and sound.",
      concept:
        "Black, white and one orange. Each phrase gets its own physical behaviour: it slams, glitches out, extrudes into 3D or smears with speed.",
      edit: "Scene changes sit on a 99.5 bpm grid, so every cut lands on the beat and the film feels inevitable rather than busy.",
      motion:
        "Letters are animated individually but laid out from real glyph metrics, so kerning holds while they move. Motion blur appears only on fast frames.",
      sound:
        "A driving track plus custom-designed impacts on every slam; the music cuts hard into silence at the end card.",
      color: "A strict three-colour system — near-black, white and signal orange — so the full stops do the shouting.",
    },
  },
  {
    slug: "toalt-trips-are-live",
    title: "Trips Are Now Live",
    subtitle: "Go solo. Find your crew.",
    brand: "TOALT",
    context: "Launch reel for TOALT",
    date: "2026-10-19",
    categories: ["Social Media Videos", "Travel Films", "Motion Graphics Design"],
    format: "9:16",
    duration: 33.6,
    summary:
      "A vertical launch reel for TOALT, cut from real traveller footage, announcing that its trips are open for booking.",
    role: ["Editing", "Kinetic titles", "Sound design"],
    tools: [],
    credits: ["Footage: traveller clips supplied by the client", "Music: “Uplifting Bass” (Mixkit)"],
    media: media("toalt-trips-live", "A woman with arms outstretched on a red cliff above the sea under the words GO SOLO", [
      "Two friends laughing and posing outside a café under the words find your CREW",
      "A traveller at a waterfall viewpoint under the words THE WORLD is waiting",
      "Aerial view of a road curving around a green island under YOUR NEXT ADVENTURE",
      "The TOALT logo on a dark end card with the line Find your next adventure",
    ]),
    story: {
      overview: "A 34-second announcement reel for Instagram: TOALT's trips are live, and this is who goes on them.",
      challenge:
        "Raw vlog clips with burned-in captions, light leaks and mixed quality — they needed to feel like one confident launch.",
      concept:
        "Keep the most human moment. The reel opens on a traveller's own voice — “Ok listen, listen!” — before the music takes over.",
      edit:
        "The music drop starts the instant her voice ends, and a second drop is re-cut into the track on a bar line to land on “Live on TOALT.”",
      motion: "Short, punchy kinetic titles that sit in the safe areas and cover the source's old captions.",
      sound: "Original clip audio for the hook, then a bass-driven track edited for two drops in under 35 seconds.",
    },
  },
  {
    slug: "agency-science",
    title: "Agency Science",
    subtitle: "Start + Scale + Sustain = Agency.",
    context: "Motion design film",
    date: "2026-10-10",
    categories: ["Motion Graphics Design", "Kinetic Typography"],
    format: "16:9",
    duration: 22,
    summary:
      "A lab-notebook motion piece that turns “starting, scaling and sustaining a seven-figure agency” into a formula.",
    role: ["Concept", "Motion design", "Typography"],
    tools: [],
    credits: [],
    media: media("agency-science", "Periodic-table style tiles St plus Sc plus Su equals Ag above the words into a science", [
      "The word Starting beside an orange signal at the centre of a target reticle",
      "The word Scaling beside a revenue chart as an orange point starts to climb",
      "The word Sustaining beside an orange nucleus in a stable orbit",
      "A full-frame orange wash with a large revenue figure in black",
    ]),
    story: {
      overview:
        "A 22-second film that treats agency growth like an experiment — measured, repeatable, predictable.",
      concept:
        "Graph paper, specimen tiles and one orange signal. The signal travels from origin to growth curve to stable orbit, floods the frame, then resolves into St + Sc + Su = Ag.",
      edit:
        "Three phases — initiation, acceleration, equilibrium — each with its own visual model, so the story reads even with the sound off.",
      motion:
        "Animated at 60 fps for smooth orbits and counters. One layout system drives both the 16:9 and 9:16 versions.",
      color: "Ink, bone and a single signal orange; a clean sans for data, mono for lab notes and an italic serif for “science.”",
    },
  },
  {
    slug: "codevibe-build-your-next-advantage",
    title: "Build Your Next Advantage",
    subtitle: "Code that moves business forward.",
    brand: "Codevibe",
    context: "Brand reel for Codevibe",
    date: "2026-10-18",
    categories: ["Brand Films", "Social Media Videos", "Motion Graphics Design"],
    format: "9:16",
    duration: 30,
    summary:
      "A 30-second vertical brand reel for Codevibe that mixes live action, voiceover and animated website UI.",
    role: ["Editing", "Motion design", "Voiceover direction", "Sound design"],
    tools: [],
    credits: ["Footage: licensed stock", "Music: “Sci-Fi Score” (Mixkit)"],
    media: media("codevibe-advantage", "A man in glasses lit by green code under the line your website is either WINNING", [
      "The word UNFORGETTABLE sliding through frame above the label First impression",
      "A floating website mock-up titled Your business, beautifully online",
      "The words DIGITAL EXPERIENCES under a phone mock-up surrounded by interface cards",
      "The Codevibe logo resolving as the closing line begins",
    ]),
    story: {
      overview: "A brand reel that makes a web studio's pitch in 30 seconds: your website is either winning customers or losing them.",
      challenge: "Explain a service business emotionally, in vertical format, without turning into a feature list.",
      concept:
        "Open on a person, then move into the product: live action hands over to floating, animated website UI that builds itself across devices.",
      edit: "The cut follows a narrated script, with key words anchored to the moments the visuals change.",
      motion:
        "The Codevibe mark rebuilt as clean vector strokes, the brand's navy-and-blue system, and UI cards that assemble in depth.",
      sound: "An Indian-English voiceover over a cinematic score, edited on its beat grid.",
    },
  },
  {
    slug: "codevibe-typography-reel",
    title: "Code That Moves Business Forward",
    subtitle: "Your vision. Our engineering.",
    brand: "Codevibe",
    context: "Typography reel for Codevibe",
    date: "2026-10-22",
    categories: ["Kinetic Typography", "Social Media Videos", "Motion Graphics Design"],
    format: "9:16",
    duration: 45,
    summary:
      "A 45-second typography-only reel for Codevibe, timed beat-for-beat to a 121 bpm groove.",
    role: ["Typography", "Motion design", "Music selection & edit"],
    tools: [],
    credits: ["Music: “Hazy After Hours” (Mixkit)"],
    media: media("codevibe-type", "YOUR VISION. OUR ENGINEERING. ONE SHARED GOAL. in white and blue type on dark navy", [
      "YOUR BUSINESS. in bold white type with a blue full stop",
      "BIG IDEAS assembling letter by letter",
      "AI & AUTOMATION with the line Intelligent systems. Measurable outcomes.",
      "The Codevibe logo above the call to action LET'S BUILD SOMETHING",
    ]),
    story: {
      overview: "A pure-type reel that lays out what Codevibe builds and why, one phrase at a time.",
      challenge: "Keep 45 seconds of text engaging on Instagram — long enough to say something, short enough to finish.",
      concept: "Calm navy, white type and a single blue accent. Each scene gets one idea and a clear rhythm.",
      edit:
        "The music was chosen by profiling eleven candidate tracks. The drop lands on the first big word; the outro's accents trigger the logo, the question and the call to action.",
      motion: "Glitch reveals, counters and orbiting words — and no unnecessary motion blur, so every letter stays crisp.",
      sound: "A 121 bpm groove with a quiet intro, a steady body and a composed outro spliced on a bar line.",
    },
  },
  {
    slug: "ui-motion-reel",
    title: "Make Every Interaction Feel Effortless",
    subtitle: "Designed to feel different.",
    context: "Self-initiated UI motion reel",
    date: "2026-10-18",
    categories: ["Motion Graphics Design", "SaaS & Product Videos"],
    format: "16:9",
    duration: 27,
    summary:
      "A product-animation reel: a dark analytics dashboard designed, then brought to life through hover, press and notify states.",
    role: ["UI design", "Product animation", "Motion design"],
    tools: [],
    credits: [],
    media: media("ui-motion-reel", "A dark analytics dashboard with charts and metric cards in violet", [
      "The headline GOOD DESIGN GETS ATTENTION. with a violet light line",
      "A glowing violet Generate report button being pressed",
      "The dashboard tilted in perspective as the camera pulls back",
      "End card: DESIGNED TO FEEL DIFFERENT. with the role line UI motion, product animation, motion design",
    ]),
    story: {
      overview: "A reel that shows how motion makes software feel considered — micro-interactions first, spectacle second.",
      concept: "One fictional workspace dashboard, explored the way a user would: hover, press, wait, get notified.",
      edit: "Short chapters, each introduced by a numbered label — hover & press, notify — then a 3D pull-back reveals the whole product.",
      motion: "Spring-based button states, live chart draws, toast notifications and a perspective camera move across the UI.",
      color: "Near-black surfaces, soft violet accents and restrained glow — premium without noise.",
    },
  },
  {
    slug: "codevibe-pitch-film",
    title: "Websites That Work",
    subtitle: "Most business websites fail for one reason.",
    brand: "Codevibe",
    context: "Pitch film for Codevibe",
    date: "2026-06-12",
    categories: ["Motion Graphics Design", "Brand Films", "SaaS & Product Videos"],
    format: "16:9",
    duration: 35,
    summary:
      "A widescreen explainer for Codevibe: problem, proof, transformation, ask — told entirely in animated interface.",
    role: ["Motion design", "Information design", "Editing"],
    tools: [],
    credits: [],
    media: media("codevibe-pitch", "An animated page-speed gauge reading 89 beside the words Page Speed", [
      "The line Most business websites fail for this reason beside a slow-loading laptop",
      "A laptop showing a travel website with an Incredible India banner",
      "A checklist titled Built to be found with search and performance items",
      "Before and after bar chart under the headline Built for conversions",
    ]),
    story: {
      overview: "A 35-second pitch film that walks a business owner from a slow website to a fast, findable one.",
      concept: "Four beats with on-screen chapter markers — the problem, the proof, the transformation, the ask.",
      edit: "Each beat gets one hero visual: a stalled loader, a live site, a speed gauge, a checklist, a chart.",
      motion: "Gauges, counters and checklists animate as data rather than decoration, so the argument reads at a glance.",
      color: "Codevibe navy with pink, lime and blue signals that colour-code bad, good and brand.",
    },
  },
  {
    slug: "codevibe-the-future-is-digital",
    title: "The Future Is Digital",
    subtitle: "Design. Development. Innovation.",
    brand: "Codevibe",
    context: "Social reel for Codevibe",
    date: "2026-05-14",
    categories: ["Motion Graphics Design", "Social Media Videos"],
    format: "9:16",
    duration: 25,
    summary: "A neon-lit vertical reel for Codevibe built from glowing type, HUD framing and the brand mark.",
    role: ["Motion design", "Typography"],
    tools: [],
    credits: [],
    media: media("codevibe-future", "WE BUILD DIGITAL EXPERIENCES in glowing type above a phone outline", [
      "The Codevibe mark glowing blue above THE FUTURE IS DIGITAL",
      "The word DESIGN glowing alone at the centre of a HUD frame",
      "BUILT TO GO VIRAL. with the line Attention is the new currency.",
      "The Codevibe logo with codevibe.in and CREATE, SCALE, DOMINATE",
    ]),
    story: {
      overview: "A 25-second social reel that introduces Codevibe in three words: design, development, innovation.",
      concept: "A dark, screen-lit world — HUD corners, status readouts and type that glows like it is being rendered live.",
      motion: "Words light up one at a time as the previous ones dim, so the eye always knows where to look.",
      color: "Deep navy with electric blue and teal bloom.",
    },
  },
  {
    slug: "codevibe-we-build-the-modern-web",
    title: "We Build the Modern Web",
    subtitle: "Your web, shipped fast.",
    brand: "Codevibe",
    context: "Services reel for Codevibe",
    date: "2026-05-14",
    categories: ["Motion Graphics Design", "Social Media Videos"],
    format: "9:16",
    duration: 35,
    summary: "A vertical services menu for Codevibe — frontend, backend, commerce and landing pages, one card at a time.",
    role: ["Motion design", "Typography", "Layout"],
    tools: [],
    credits: [],
    media: media("codevibe-web", "we build the modern web. in large white and blue type on a navy gradient", [
      "frontend. with the line interfaces that feel alive, and a large outlined 01",
      "backend & APIs. with technology tags such as Node.js, Go and PostgreSQL",
      "commerce & CMS. with the line shopify, wordpress, headless, custom",
      "your web, shipped fast. with fast. highlighted in yellow",
    ]),
    story: {
      overview: "A 35-second reel that turns a services list into something people watch to the end.",
      concept: "A numbered card system — 01 to 05 — with oversized outlined numerals, tech tags and a progress indicator.",
      motion: "Cards slide on a consistent rhythm while tags pop in sequence; the finale lands a highlighter swipe on “fast.”",
      color: "Navy-to-teal gradients with blue, teal and a single yellow highlight for the payoff.",
    },
  },
];

export const publishedProjects = projects.filter((p) => !p.placeholder);

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

/** Next project in list order, wrapping around. */
export function nextProject(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}

/** Card/list label: "16:9 · 1:08" for films, "4:3 · Design" for still designs. */
export function formatLabel(p: Pick<Project, "format" | "duration" | "kind">) {
  return `${p.format} · ${p.kind === "design" ? "Design" : formatDuration(p.duration)}`;
}

export function formatDuration(seconds: number) {
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** ISO 8601 duration for structured data, e.g. PT1M8S. */
export function isoDuration(seconds: number) {
  const s = Math.round(seconds);
  const m = Math.floor(s / 60);
  return `PT${m ? `${m}M` : ""}${s % 60}S`;
}

export const storySections: { key: keyof Project["story"]; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "challenge", label: "Creative challenge" },
  { key: "concept", label: "Visual concept" },
  { key: "edit", label: "Editing & storytelling" },
  { key: "motion", label: "Motion & typography" },
  { key: "sound", label: "Sound & music" },
  { key: "color", label: "Color grading" },
];
