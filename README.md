# krishpatel.xyz

Krish Patel's portfolio, built as a 16-bit RPG set on Duke's West Campus.
Next.js 16 (App Router), React 19, Tailwind CSS 4.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run lint
```

## Where to edit things

| What | File |
| --- | --- |
| Projects | `lib/projects.ts` (add `public/art/item-<slug>.png` for a new project) |
| Jobs, internships, research, education | `lib/experience.ts` |
| Skills | `lib/skills.ts` ("used in" links come from project tags) |
| Name, year, level, current quest | `lib/profile.ts` (bump `level` and `year` each fall) |
| Campus hotspots in explore mode | `lib/world.ts` |
| Order of the home page sections | `app/page.tsx` + `navLinks` in `components/Navbar.tsx` |
| Links | `lib/socials.ts` |
| Travel map | `lib/travel.ts` |

The XP bar is the real percentage of the current academic year completed.

## Artwork

`design/concept.webp` is the concept art. `scripts/art` turns it into the layered,
true-grid sprites in `public/art` (sky, clouds, campus, window lights, banner,
character, icons) with every piece of baked-in UI painted out, so the whole
interface is real HTML.

```bash
pip install pillow numpy scipy opencv-python-headless fonttools brotli
python3 scripts/art/plate.py /tmp/art    # clean plate (the directory must exist)
python3 scripts/art/layers.py /tmp/art   # layers and sprites
python3 scripts/art/ui.py                # frames, item sprites, icon, social card
python3 scripts/art/fonts.py <ttf dir>   # pixel fonts from Zilla Slab + Share Tech
```

Fonts are OFL derivatives; see `app/fonts/OFL.txt`.
