// Content model from output/thelastvegas-build-spec.md (band-archive repo).
// Every record must say where it came from (`source`) and whether it may be
// published (`visibility`). Records marked "private" never reach a page.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const source = z.string().min(1, "every record needs a source in the archive");
const visibility = z.enum(["public", "private"]).default("public");
// Archive dates: YYYY, YYYY-MM or YYYY-MM-DD, or "unknown". Never guessed.
const archiveDate = z.union([
  z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/),
  z.literal("unknown"),
]);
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
      notes: z.string().optional(),
      credits: z.array(z.object({ role: z.string(), name: z.string() })).default([]),
      tracks: z.array(z.string()).default([]),
      links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
      source,
      visibility,
    }),
});

const shows = defineCollection({
  loader: yaml("shows"),
  schema: z.object({
    date: archiveDate,
    what: z.string(),
    where: z.string().optional(),
    with: z.array(z.string()).default([]),
    status: z.enum(["played", "cancelled", "never-happened", "unknown-date"]),
    source,
    visibility,
  }),
});

const people = defineCollection({
  loader: yaml("people"),
  schema: z.object({
    name: z.string(),
    instrument: z.string(),
    years: z.string(),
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
      .array(z.object({ date: archiveDate, text: z.string(), source }))
      .default([]),
    photos: z.array(z.string()).default([]), // ids from the media collection
    source,
    visibility,
  }),
});

const media = defineCollection({
  loader: yaml("media"),
  schema: ({ image }) =>
    z.object({
      file: image(),
      alt: z.string().min(1),
      caption: z.string(),
      date: archiveDate.optional(),
      credit: z.string().default("Photographer unknown."),
      kind: z.enum(["photo", "poster", "artefact", "cover", "video"]),
      source,
      visibility,
    }),
});

export const collections = { releases, shows, people, chapters, media };
