// Content model from output/thelastvegas-build-spec.md (band-archive repo).
//
// This repo is PUBLIC. Private material from the archive (anything marked private there)
// never enters these files at all. `visibility: hidden` only holds back a record that is
// fine to publish but not ready yet; hidden records are filtered out in src/lib/content.ts.
//
// Every record says where it came from (`source`), pointing back into the band archive.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const source = z.string().min(1, "every record needs a source in the archive");
const visibility = z.enum(["public", "hidden"]).default("public");
// Archive dates: YYYY, YYYY-MM or YYYY-MM-DD, or "unknown". Never guessed.
// YAML reads an unquoted 2010-04-17 as a timestamp; turn it back into the plain date.
const archiveDate = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : typeof v === "number" ? String(v) : v),
  z.union([z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/), z.literal("unknown")]),
);
// A date, an optional end date, and an optional label ("Fall 2008") used instead of
// the formatted date when the archive only knows a season.
const dated = {
  date: archiveDate,
  end: archiveDate.optional(),
  when: z.string().optional(),
};
const yaml = (dir: string) => glob({ pattern: "**/*.yaml", base: `./src/data/${dir}` });

const releases = defineCollection({
  loader: yaml("releases"),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      year: z.number().int(),
      type: z.enum(["LP", "EP", "single", "reissue"]),
      counted: z.boolean(), // part of the pinned release count of 10
      label: z.string().optional(),
      catalog: z.string().optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      notes: z.string(),
      body: z.string().optional(),
      credits: z.array(z.object({ role: z.string(), name: z.string() })).default([]),
      lineup: z.array(z.string()).default([]),
      tracks: z.array(z.string()).default([]), // full track list, in order, only when known
      highlights: z.array(z.string()).default([]),
      press: z.array(z.string()).default([]),
      photos: z.array(z.string()).default([]), // ids in the media collection
      links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
      source,
      visibility,
    }),
});

const shows = defineCollection({
  loader: yaml("shows"),
  schema: z.object({
    ...dated,
    what: z.string(),
    where: z.string().optional(),
    with: z.array(z.string()).default([]),
    status: z.enum(["played", "cancelled", "unknown-date"]),
    source,
    visibility,
  }),
});

const people = defineCollection({
  loader: yaml("people"),
  schema: z.object({
    name: z.string(),
    instrument: z.string(),
    from: z.number().int(),
    to: z.number().int().optional(),
    current: z.boolean(),
    line: z.string(),
    order: z.number().int().default(100),
    source,
    visibility,
  }),
});

const chapters = defineCollection({
  loader: yaml("chapters"),
  schema: z.object({
    order: z.number().int(),
    years: z.string(),
    title: z.string(),
    body: z.string(),
    events: z
      .array(
        z.object({
          ...dated,
          text: z.string(),
          cite: z.string().optional(), // short label shown on the page
          missing: z.boolean().default(false), // a gap we're asking readers about
          source,
        }),
      )
      .default([]),
    photos: z.array(z.string()).default([]),
    source,
    visibility,
  }),
});

const media = defineCollection({
  loader: yaml("media"),
  schema: ({ image }) =>
    z
      .object({
        file: image(),
        alt: z.string().min(1),
        caption: z.string(),
        date: archiveDate.optional(),
        credit: z.string().optional(),
        kind: z.enum(["photo", "poster", "artefact", "cover", "video"]),
        source,
        visibility,
      })
      .refine((m) => m.kind === "poster" || m.kind === "cover" || !!m.credit, {
        message: 'photos and artefacts need a credit; use "Photographer unknown." if unknown',
      }),
});

export const collections = { releases, shows, people, chapters, media };
