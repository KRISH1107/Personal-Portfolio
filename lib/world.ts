/**
 * Places on the campus scene. Coordinates are art pixels on the 836x470 grid
 * used by public/art, so they stay glued to the artwork at any size.
 */
export const GRID = { w: 836, h: 470 } as const;

export type Place = {
  id: string;
  /** Real place on campus */
  place: string;
  /** Portfolio section it leads to */
  section: string;
  href: string;
  line: string;
  box: { x: number; y: number; w: number; h: number };
};

/** Ordered left to right, which is also the arrow-key order. */
export const places: Place[] = [
  {
    id: "cameron",
    place: "Road to Cameron Indoor",
    section: "Power Rankings",
    href: "/hobbies/sports",
    line: "Follow the banner to Cameron. My weekly NFL and NBA power rankings live here.",
    box: { x: 146, y: 280, w: 56, h: 78 },
  },
  {
    id: "union",
    place: "Brodhead Center, West Union",
    section: "Contact",
    href: "/contact",
    line: "The place to meet up. Send me a message and say hi.",
    box: { x: 247, y: 238, w: 124, h: 72 },
  },
  {
    // the character on the overlook wall; box matches `.krish` in globals.css
    id: "krish",
    place: "Krish",
    section: "About Me",
    href: "/about",
    line: "That's me, taking in the view. Find out who I am when I'm not shipping code.",
    box: { x: 394, y: 284, w: 48, h: 90 },
  },
  {
    id: "chapel",
    place: "Duke Chapel",
    section: "Projects",
    href: "/projects",
    line: "The landmark everything is built around. Step inside to see what I've built.",
    box: { x: 455, y: 76, w: 50, h: 160 },
  },
  {
    id: "horizon",
    place: "Beyond the Horizon",
    section: "Travel",
    href: "/hobbies",
    line: "The map doesn't end at Durham. See every country I've visited so far.",
    box: { x: 560, y: 90, w: 46, h: 28 },
  },
  {
    id: "library",
    place: "Perkins + Rubenstein Libraries",
    section: "Experience",
    href: "/experience",
    line: "Every chapter so far is on the shelf. Read about my journey.",
    box: { x: 584, y: 196, w: 236, h: 62 },
  },
  {
    id: "academic",
    place: "Academic Quad",
    section: "Skills",
    href: "/skills",
    line: "Where the tools get sharpened. Check my inventory.",
    box: { x: 612, y: 272, w: 224, h: 90 },
  },
];
