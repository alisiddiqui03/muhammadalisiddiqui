# Portrait

`portrait.webp` is M Ali Siddiqui's collage portrait: the supplied photo with its
flat cream background removed (flood filled from the edges, ~1px feathered
edge), so the white sticker contours sit straight on the page. It's
1100×1469, close to the 3:4 box the layout was designed around. The original
is kept in `portfolio-migration-data/assets/portrait/`.

It is used by:

| section | crop key | notes                                   |
| ------- | -------- | --------------------------------------- |
| About   | `frame`  | large, tilted, beside the introduction  |
| Contact | `bust`   | smaller, bottom right (desktop only)    |

The hero no longer shows a portrait. Its slot holds the AI guide (Alix).

To use different poses per section later, add more files here and point
`portrait.sources` in `lib/site.ts` at them. Keep transparent backgrounds and
roughly 3:4 proportions.
