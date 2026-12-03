export type Festival = string;
export type AiTool = string;

export type Prompt = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  festival: Festival;
  tool: AiTool;
  author: string;
  createdAt: string;
  views: number;
  copies: number;
  promptText: string;
};

export const prompts: Prompt[] = [
  {
    id: "diwali-golden-hour",
    title: "Golden Hour Diwali",
    description: "A warm, cinematic portrait lit by the glow of Diwali diyas.",
    imageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f",
    festival: "Diwali",
    tool: "Midjourney",
    author: "Aarav Mehta",
    createdAt: "2025-10-18",
    views: 2840,
    copies: 642,
    promptText: "Editorial portrait of a young Indian woman celebrating Diwali, holding a delicate brass diya near her face, warm amber candlelight, deep indigo silk sari, marigold details, intimate cinematic composition, natural skin texture, 85mm portrait lens, soft bokeh, rich shadows, fine-art photography --ar 4:5 --stylize 180",
  },
  {
    id: "holi-colour-stories",
    title: "Colour in Motion",
    description: "A joyful Holi moment, captured mid-laugh and mid-colour.",
    imageUrl: "https://images.unsplash.com/photo-1531058020387-3be344556be6",
    festival: "Holi",
    tool: "Stable Diffusion",
    author: "Mira Kapoor",
    createdAt: "2025-10-12",
    views: 2130,
    copies: 518,
    promptText: "Candid editorial photograph of friends celebrating Holi in Jaipur, clouds of vivid gulal suspended in the air, candid laughter, sunlit courtyard, tactile cotton kurtas, documentary photography, motion frozen at 1/1000s, authentic color, film grain, joyful and unposed",
  },
  {
    id: "navratri-afterglow",
    title: "After the Garba",
    description: "The last song of the night, still bright in every detail.",
    imageUrl: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30",
    festival: "Navratri",
    tool: "Midjourney",
    author: "Rhea Shah",
    createdAt: "2025-10-09",
    views: 1760,
    copies: 407,
    promptText: "A cinematic full-length portrait of a Gujarati dancer after garba, intricate mirror-work chaniya choli catching warm festival lights, joyful movement, softly blurred crowd, midnight blue sky, documentary fashion photography, rich jewel tones, natural expressive face, vertical composition --ar 4:5",
  },
  {
    id: "diwali-homecoming",
    title: "A Homecoming Glow",
    description: "A quiet moment at the doorway as the family arrives home.",
    imageUrl: "https://images.unsplash.com/photo-1528605248644-14dd04022da1",
    festival: "Diwali",
    tool: "ChatGPT",
    author: "Kabir Sethi",
    createdAt: "2025-10-04",
    views: 1540,
    copies: 366,
    promptText: "Create a heartfelt lifestyle photograph of an Indian family arriving home for Diwali, a parent lighting the first diya at the threshold, rangoli in the foreground, golden practical lighting, candid expressions, understated traditional clothing, cinematic yet natural, shot on 35mm film",
  },
  {
    id: "durga-puja-portrait",
    title: "Sindoor & Celebration",
    description: "A vivid, joyful portrait from the final day of Durga Puja.",
    imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552",
    festival: "Durga Puja",
    tool: "DALL·E",
    author: "Ananya Bose",
    createdAt: "2025-09-29",
    views: 1290,
    copies: 321,
    promptText: "Vibrant editorial photograph of a Bengali woman celebrating sindoor khela, joyful smile, white sari with red border, vermilion powder on her cheeks, blurred Durga Puja pandal behind her, warm natural light, respectful cultural portrait, fine details, documentary photography",
  },
  {
    id: "holi-pink-morning",
    title: "A Pink Morning",
    description: "Soft morning light meets the bright colours of Holi.",
    imageUrl: "https://images.unsplash.com/photo-1530789253388-582c481c54b0",
    festival: "Holi",
    tool: "Midjourney",
    author: "Mira Kapoor",
    createdAt: "2025-09-24",
    views: 1170,
    copies: 289,
    promptText: "Dreamy close-up portrait for Holi, a young woman with a trace of rose-pink gulal on her cheek, soft morning sunlight, flowers and color powder in foreground, gentle analog film grain, muted pastel palette with vivid fuchsia accents, shallow depth of field, intimate editorial photography --ar 4:5",
  },
  {
    id: "diwali-lantern-light",
    title: "Lantern Light",
    description: "A simple still life with all the warmth of the season.",
    imageUrl: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3",
    festival: "Diwali",
    tool: "Stable Diffusion",
    author: "Aarav Mehta",
    createdAt: "2025-09-20",
    views: 980,
    copies: 246,
    promptText: "Art-directed still life of handmade clay diyas and marigold flowers on a dark wooden table, one flame glowing at blue hour, delicate rangoli details, warm amber against deep plum shadows, tactile textures, refined Indian festive editorial, no text, 50mm lens",
  },
  {
    id: "navratri-mirrorwork",
    title: "Mirrorwork in Motion",
    description: "A close crop on the craft, colour and energy of Navratri.",
    imageUrl: "https://images.unsplash.com/photo-1518837695005-2083093ee35b",
    festival: "Navratri",
    tool: "ChatGPT",
    author: "Rhea Shah",
    createdAt: "2025-09-15",
    views: 870,
    copies: 203,
    promptText: "Dynamic fashion editorial close-up of a dancer twirling in embroidered Gujarati mirror-work fabric, tiny mirrors catching pinpoints of warm light, colorful motion blur at the edges, authentic textile craftsmanship, tactile detail, joyful festive energy, shallow depth of field",
  },
];

export const festivals = ["All festivals", "Diwali", "Holi", "Navratri", "Durga Puja"] as const;
export const tools = ["All tools", "Midjourney", "ChatGPT", "Stable Diffusion", "DALL·E"] as const;

export function getPrompt(id: string) {
  return prompts.find((prompt) => prompt.id === id);
}
