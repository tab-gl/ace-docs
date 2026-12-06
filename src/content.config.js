import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { docsSchema } from "@astrojs/starlight/schema";

/**
 * Keep the existing docs/ tree as the canonical content source.
 * This avoids a destructive content move during the framework migration.
 */
export const collections = {
  docs: defineCollection({
    loader: glob({
      base: "./docs",
      pattern: "**/[^_]*.md"
    }),
    schema: docsSchema()
  })
};
