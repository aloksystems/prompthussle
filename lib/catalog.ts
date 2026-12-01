export const FACE_LOCK =
  "Use the uploaded photo as the face reference. Keep the face exactly identical (100% match, natural skin tone, no beautifying or changing facial features).";

export const NEGATIVE_PROMPT =
  "blurry face, distorted hands, cartoon, watermark, plastic skin, extra limbs";

export type FestivalInfo = {
  name: string;
  slug: string;
  description: string;
  heroImageUrl: string;
  gradient: string;
  emoji: string;
  sortOrder: number;
};

export const festivals: FestivalInfo[] = [
  { name: "Diwali", slug: "diwali", description: "Light up your feed with warm, golden Diwali portraits, diyas and rangoli.", heroImageUrl: "https://images.unsplash.com/photo-1605379399642-870262d3d051?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#B23A2E 0%,#D98E2B 100%)", emoji: "🪔", sortOrder: 1 },
  { name: "Holi", slug: "holi", description: "A burst of gulal, laughter and colour for your Holi memories.", heroImageUrl: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#C2416B 0%,#7C5BC4 50%,#2E8AA5 100%)", emoji: "🎨", sortOrder: 2 },
  { name: "Navratri", slug: "navratri", description: "Garba-ready portraits, dazzling chaniya cholis and dandiya nights.", heroImageUrl: "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#C2652E 0%,#C99A2E 100%)", emoji: "💃", sortOrder: 3 },
  { name: "Eid", slug: "eid", description: "Celebrate Eid with elegant festive portraits and moonlit moments.", heroImageUrl: "https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#2F7A5B 0%,#A8833A 100%)", emoji: "🌙", sortOrder: 4 },
  { name: "Bakrid", slug: "bakrid", description: "Thoughtful, joyful portraits for a day of gratitude and togetherness.", heroImageUrl: "https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#2E6B57 0%,#A8833A 100%)", emoji: "✨", sortOrder: 5 },
  { name: "Chhath Puja", slug: "chhath", description: "Golden sunrise, riverside ghats and heartfelt Chhath traditions.", heroImageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#C25C28 0%,#D0A62E 100%)", emoji: "🌅", sortOrder: 6 },
  { name: "New Year", slug: "new-year", description: "Start the year with celebratory portraits, sparkle and fresh energy.", heroImageUrl: "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#5E4F9E 0%,#B23A2E 100%)", emoji: "🎉", sortOrder: 7 },
  { name: "Bhai Dooj", slug: "bhai-dooj", description: "Capture sibling love, tilak traditions and the little moments in between.", heroImageUrl: "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#B23A2E 0%,#D9802B 100%)", emoji: "🧡", sortOrder: 8 },
  { name: "Raksha Bandhan", slug: "raksha-bandhan", description: "A keepsake for the bond, the rakhi and every shared childhood story.", heroImageUrl: "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#AB3A54 0%,#D98E2B 100%)", emoji: "🎀", sortOrder: 9 },
  { name: "Ganesh Chaturthi", slug: "ganesh-chaturthi", description: "Celebrate Bappa with joyful, colourful portraits and festive details.", heroImageUrl: "https://images.unsplash.com/photo-1605379399642-870262d3d051?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#C25C28 0%,#D9A93E 100%)", emoji: "🐘", sortOrder: 10 },
  { name: "Onam", slug: "onam", description: "Kasavu elegance, pookalam colours and the warmth of Kerala at Onam.", heroImageUrl: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#2E7A4B 0%,#C99A2E 100%)", emoji: "🌼", sortOrder: 11 },
  { name: "Karwa Chauth", slug: "karwa-chauth", description: "Moonlit romance, mehendi details and timeless festive elegance.", heroImageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#9E2C34 0%,#B07A38 100%)", emoji: "🌕", sortOrder: 12 },
  { name: "Janmashtami", slug: "janmashtami", description: "Playful, devotional Janmashtami-inspired portraits with a festive glow.", heroImageUrl: "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=1400&q=85", gradient: "linear-gradient(135deg,#33487E 0%,#B07A38 100%)", emoji: "🦚", sortOrder: 13 },
];

const promptIdeas: Record<string, { title: string; subject: "GIRLS" | "BOYS" | "COUPLE" | "FAMILY" | "KIDS" | "GENERAL"; outfit: string; scene: string; tags: string[] }[]> = {
  diwali: [
    { title: "Golden Diya Portrait", subject: "GIRLS", outfit: "a jewel-toned silk saree with delicate gold zari", scene: "holding a glowing brass diya beside a hand-painted rangoli", tags: ["diya", "saree", "rangoli"] },
    { title: "Midnight Sparkler Glow", subject: "BOYS", outfit: "an ivory kurta with subtle embroidered detailing", scene: "tracing a sparkler beneath a softly lit Diwali night sky", tags: ["sparkler", "kurta", "night"] },
    { title: "Diwali Together", subject: "COUPLE", outfit: "coordinated maroon and gold festive Indian outfits", scene: "sharing a quiet smile among glowing diyas and marigold garlands", tags: ["couple", "diyas", "marigold"] },
    { title: "A Home Full of Light", subject: "FAMILY", outfit: "coordinated jewel-toned traditional Indian outfits", scene: "a family gathered around a colourful rangoli in a warmly lit home", tags: ["family", "rangoli", "home"] },
    { title: "Little Rangoli Artist", subject: "KIDS", outfit: "a bright embroidered kurta and comfortable festive clothes", scene: "carefully placing flower petals around a small rangoli and diya", tags: ["kids", "rangoli", "flowers"] },
  ],
  holi: [
    { title: "Gulal in the Golden Hour", subject: "GIRLS", outfit: "a white cotton kurta with colourful dupatta", scene: "laughing as pink and saffron gulal catches the afternoon light", tags: ["gulal", "kurta", "colour"] },
    { title: "Holi Colour Burst", subject: "BOYS", outfit: "a simple white kurta lightly dusted with bright gulal", scene: "celebrating as a vibrant cloud of Holi colour blooms behind him", tags: ["colour", "portrait", "festival"] },
    { title: "Colourful Holi Duo", subject: "COUPLE", outfit: "complementary white kurtas with playful splashes of colour", scene: "sharing a joyful moment amid a gentle burst of pink and blue gulal", tags: ["couple", "gulal", "joy"] },
    { title: "Holi with Everyone", subject: "FAMILY", outfit: "comfortable white Indian outfits with soft gulal accents", scene: "a close family portrait with flower petals and colourful powder in the air", tags: ["family", "colour", "portrait"] },
    { title: "Little Holi Celebration", subject: "KIDS", outfit: "a crisp white kurta and bright cotton scarf", scene: "giggling with safe, soft flower petals and pastel gulal in a sunny courtyard", tags: ["kids", "courtyard", "petals"] },
  ],
  navratri: [
    { title: "Garba Night, Main Character", subject: "GIRLS", outfit: "a mirror-work chaniya choli in fuchsia, orange and gold", scene: "mid-garba twirl beneath strings of warm lights at a festive ground", tags: ["garba", "chaniya choli", "dandiya"] },
    { title: "Dandiya Under the Lights", subject: "BOYS", outfit: "a colourful embroidered kediyu with a traditional kediyu jacket", scene: "holding decorated dandiya sticks at a lively Navratri celebration", tags: ["dandiya", "kediyu", "garba"] },
    { title: "A Garba Pair", subject: "COUPLE", outfit: "coordinated mirror-work outfits in festive jewel tones", scene: "dancing dandiya together with a glowing circle of lights behind them", tags: ["couple", "dandiya", "dance"] },
    { title: "Family Garba Portrait", subject: "FAMILY", outfit: "coordinated Gujarati festive wear with embroidered details", scene: "posing together at a vibrant garba ground with marigold decorations", tags: ["family", "garba", "Gujarati"] },
    { title: "Tiny Dandiya Star", subject: "KIDS", outfit: "a colourful lightweight chaniya choli or kediyu with mirror-work accents", scene: "holding child-safe decorated dandiya sticks beneath festive lanterns", tags: ["kids", "dandiya", "lanterns"] },
  ],
  eid: [
    { title: "Eid Moonlight Portrait", subject: "GIRLS", outfit: "an elegant pastel salwar suit with fine embroidery and a graceful dupatta", scene: "standing beneath a crescent moon with lanterns glowing softly around her", tags: ["Eid", "moon", "lanterns"] },
    { title: "Eid Mubarak, Golden Hour", subject: "BOYS", outfit: "a crisp ivory kurta with a tailored festive waistcoat", scene: "a serene courtyard framed by warm lantern light and delicate crescent details", tags: ["Eid Mubarak", "kurta", "crescent"] },
    { title: "Eid Together", subject: "COUPLE", outfit: "coordinated elegant festive outfits in ivory, sage and gold", scene: "sharing a warm Eid greeting in a softly illuminated courtyard", tags: ["couple", "Eid", "gold"] },
    { title: "Eid at Home", subject: "FAMILY", outfit: "refined coordinated traditional outfits in soft festive colours", scene: "a welcoming family gathering around a beautifully set Eid table", tags: ["family", "Eid", "togetherness"] },
    { title: "Little Eid Celebration", subject: "KIDS", outfit: "a comfortable embroidered kurta or festive dress in a bright jewel tone", scene: "smiling beside glowing lanterns and a crescent-shaped decoration", tags: ["kids", "lantern", "celebration"] },
  ],
  bakrid: [
    { title: "Bakrid in Soft Gold", subject: "GIRLS", outfit: "a graceful embroidered salwar kameez in sage and antique gold", scene: "a peaceful family courtyard with elegant geometric lanterns", tags: ["Bakrid", "embroidery", "lantern"] },
    { title: "Festive Kurta Portrait", subject: "BOYS", outfit: "a tailored white kurta and subtle embroidered waistcoat", scene: "standing beneath a softly lit arch on a joyful day of gratitude", tags: ["Bakrid", "kurta", "portrait"] },
    { title: "Together for Eid al-Adha", subject: "COUPLE", outfit: "coordinated traditional outfits in cream and muted emerald", scene: "sharing a warm greeting with soft lanterns in the background", tags: ["couple", "gratitude", "festive"] },
    { title: "A Day with Family", subject: "FAMILY", outfit: "modest coordinated festive Indian outfits in warm neutral tones", scene: "gathered around a welcoming dining table in a sunlit home", tags: ["family", "dining", "togetherness"] },
    { title: "Little Festive Moment", subject: "KIDS", outfit: "a comfortable embroidered kurta in a soft pastel shade", scene: "holding a small gift beside glowing decorative lanterns", tags: ["kids", "gift", "Bakrid"] },
  ],
  chhath: [
    { title: "Sunrise at the Ghat", subject: "GIRLS", outfit: "a traditional yellow silk saree with a red border", scene: "standing at a peaceful riverside ghat at sunrise beside a bamboo soop", tags: ["ghat", "soop", "sunrise"] },
    { title: "Chhath at First Light", subject: "BOYS", outfit: "a clean cream kurta with a saffron scarf", scene: "watching the sunrise over a river lined with floating diyas", tags: ["river", "diyas", "sunrise"] },
    { title: "Chhath Together", subject: "COUPLE", outfit: "a yellow saree and a complementary cream kurta", scene: "a respectful riverside offering scene in warm early-morning light", tags: ["couple", "offering", "ghat"] },
    { title: "Family at the Riverside", subject: "FAMILY", outfit: "traditional festive clothes in saffron, cream and marigold", scene: "standing together at the riverbank as the sun rises over the ghat", tags: ["family", "riverbank", "tradition"] },
    { title: "Chhath Morning with Kids", subject: "KIDS", outfit: "comfortable festive clothes in bright marigold and cream", scene: "watching reflections of small diyas on the calm river with family", tags: ["kids", "river", "diyas"] },
  ],
  "new-year": [
    { title: "New Year, New Glow", subject: "GIRLS", outfit: "a contemporary midnight-blue outfit with elegant metallic accents", scene: "welcoming the new year as soft gold confetti falls behind her", tags: ["New Year", "confetti", "portrait"] },
    { title: "Midnight Countdown", subject: "BOYS", outfit: "a sharp black bandhgala with a subtle pocket square", scene: "celebrating beneath distant city fireworks and warm party lights", tags: ["midnight", "fireworks", "style"] },
    { title: "Our New Year Moment", subject: "COUPLE", outfit: "coordinated eveningwear in black and champagne gold", scene: "sharing a midnight toast with tasteful confetti and soft bokeh", tags: ["couple", "midnight", "celebration"] },
    { title: "A Fresh Year Together", subject: "FAMILY", outfit: "festive smart-casual outfits with coordinated gold accents", scene: "counting down together at home beneath warm string lights", tags: ["family", "countdown", "home"] },
    { title: "Little New Year Cheer", subject: "KIDS", outfit: "a comfortable festive party outfit with a tiny gold accent", scene: "holding colourful paper streamers under gentle party lights", tags: ["kids", "party", "new year"] },
  ],
  "bhai-dooj": [
    { title: "The Bhai Dooj Tilak", subject: "GIRLS", outfit: "a festive silk kurta with delicate embroidery", scene: "applying a tilak to her brother in a warmly decorated home", tags: ["tilak", "siblings", "tradition"] },
    { title: "Bhai Dooj, Brother's Edition", subject: "BOYS", outfit: "a festive kurta in deep teal with a refined embroidered collar", scene: "sharing a smile with his sister after the tilak ceremony", tags: ["brother", "sibling", "family"] },
    { title: "Siblings and Sweet Moments", subject: "GENERAL", outfit: "coordinated traditional sibling outfits in festive jewel tones", scene: "sitting together with a decorated thali and small festive gifts", tags: ["siblings", "thali", "gifts"] },
    { title: "The Whole Sibling Squad", subject: "FAMILY", outfit: "coordinated festive Indian outfits in warm reds and golds", scene: "gathered together for a joyful Bhai Dooj family portrait", tags: ["family", "siblings", "portrait"] },
    { title: "Little Sibling Tradition", subject: "KIDS", outfit: "comfortable colourful festive kurtas and dresses", scene: "sharing sweets and a gentle tilak ritual with their family nearby", tags: ["kids", "siblings", "sweets"] },
  ],
  "raksha-bandhan": [
    { title: "A Rakhi for My Brother", subject: "GIRLS", outfit: "a bright embroidered kurta with a light festive dupatta", scene: "tying a colourful rakhi on her brother's wrist beside a decorated thali", tags: ["rakhi", "siblings", "thali"] },
    { title: "Brother's Rakhi Portrait", subject: "BOYS", outfit: "a simple festive kurta in soft blue with rolled sleeves", scene: "looking at a new rakhi on his wrist with a warm smile", tags: ["rakhi", "brother", "portrait"] },
    { title: "Rakhi Day Together", subject: "GENERAL", outfit: "coordinated sibling outfits with subtle festive embroidery", scene: "sharing a candid laugh after the rakhi ceremony at home", tags: ["siblings", "raksha bandhan", "home"] },
    { title: "Rakhi with the Whole Family", subject: "FAMILY", outfit: "coordinated traditional outfits in bright celebratory colours", scene: "gathered around the rakhi thali for a joyful family photo", tags: ["family", "rakhi", "celebration"] },
    { title: "Tiny Rakhi Tradition", subject: "KIDS", outfit: "comfortable festive clothes in cheerful pink and blue", scene: "showing off a colourful rakhi with a plate of sweets nearby", tags: ["kids", "rakhi", "sweets"] },
  ],
  "ganesh-chaturthi": [
    { title: "Bappa's Festive Glow", subject: "GIRLS", outfit: "a graceful saffron saree with a fine gold border", scene: "standing near a tasteful marigold Ganesh Chaturthi decoration with modaks", tags: ["Bappa", "modak", "marigold"] },
    { title: "Ganpati Celebration Portrait", subject: "BOYS", outfit: "a cream kurta with a bright saffron Nehru jacket", scene: "posing beside a flower-adorned festive home altar", tags: ["Ganpati", "kurta", "flowers"] },
    { title: "Ganpati with Love", subject: "COUPLE", outfit: "coordinated saffron and cream traditional outfits", scene: "sharing a joyful moment near a marigold and mango-leaf decoration", tags: ["couple", "Ganpati", "festive"] },
    { title: "Our Ganesh Chaturthi Home", subject: "FAMILY", outfit: "coordinated festive Indian clothes in saffron, cream and green", scene: "a family portrait beside a tasteful Bappa decoration and modak platter", tags: ["family", "modak", "celebration"] },
    { title: "Little Modak Helper", subject: "KIDS", outfit: "a comfortable saffron kurta with a small festive stole", scene: "helping arrange flowers and modaks for a family celebration", tags: ["kids", "modak", "flowers"] },
  ],
  onam: [
    { title: "Kasavu in the Sunlight", subject: "GIRLS", outfit: "an elegant Kerala kasavu saree with a crisp gold border", scene: "standing beside a colourful pookalam in a sunlit Kerala courtyard", tags: ["kasavu", "pookalam", "Kerala"] },
    { title: "Onam in Traditional White", subject: "BOYS", outfit: "a traditional white mundu with a gold border and cream shirt", scene: "standing near a flower pookalam outside a Kerala home", tags: ["mundu", "Onam", "flowers"] },
    { title: "Onam Together", subject: "COUPLE", outfit: "coordinated Kerala kasavu and mundu with gold borders", scene: "sharing a candid smile beside an intricate pookalam", tags: ["couple", "kasavu", "pookalam"] },
    { title: "A Kerala Onam Gathering", subject: "FAMILY", outfit: "traditional white and gold Kerala festive clothing", scene: "posing together beside a vibrant flower carpet and banana leaves", tags: ["family", "Kerala", "Onam"] },
    { title: "Little Onam Smiles", subject: "KIDS", outfit: "comfortable white and gold traditional Kerala festive wear", scene: "placing marigold petals around a small family pookalam", tags: ["kids", "flowers", "pookalam"] },
  ],
  "karwa-chauth": [
    { title: "Moonlit Karwa Chauth", subject: "GIRLS", outfit: "a deep red silk saree with delicate gold embroidery and mehendi", scene: "looking toward the full moon through a decorative sieve on a terrace", tags: ["moon", "mehendi", "saree"] },
    { title: "A Moonlit Evening", subject: "BOYS", outfit: "a classic ivory kurta with a deep red pocket square", scene: "standing on a terrace beneath a soft moonlit sky with lanterns", tags: ["moonlight", "kurta", "terrace"] },
    { title: "Under the Same Moon", subject: "COUPLE", outfit: "a red bridal-inspired saree and complementary ivory sherwani", scene: "sharing a tender glance beneath the moon on a candlelit terrace", tags: ["couple", "moon", "romance"] },
    { title: "Karwa Chauth at Home", subject: "FAMILY", outfit: "coordinated traditional clothes in deep red and warm gold", scene: "gathered for a festive evening with a decorated thali and soft lights", tags: ["family", "thali", "tradition"] },
    { title: "Little Festive Moon Watchers", subject: "KIDS", outfit: "comfortable festive Indian outfits in maroon and gold", scene: "watching the moon with family from a softly lit terrace", tags: ["kids", "moon", "family"] },
  ],
  janmashtami: [
    { title: "Peacock Blue Janmashtami", subject: "GIRLS", outfit: "a bright blue lehenga with a peacock-feather hair accessory", scene: "standing by a tasteful flute and flower Janmashtami decoration", tags: ["peacock", "flute", "blue"] },
    { title: "Janmashtami Festive Portrait", subject: "BOYS", outfit: "a traditional yellow dhoti-kurta with a small peacock feather accent", scene: "smiling beside a decorated matki and soft flower garlands", tags: ["matki", "yellow", "flowers"] },
    { title: "Janmashtami Together", subject: "COUPLE", outfit: "coordinated peacock blue and saffron traditional outfits", scene: "sharing a festive moment beneath marigold garlands and gentle lights", tags: ["couple", "saffron", "garlands"] },
    { title: "A Janmashtami Family Portrait", subject: "FAMILY", outfit: "traditional festive clothes in peacock blue, yellow and cream", scene: "gathered beside a tasteful matki decoration with flowers and diyas", tags: ["family", "matki", "Janmashtami"] },
    { title: "Little Dahi Handi Star", subject: "KIDS", outfit: "a comfortable yellow dhoti-kurta with a simple peacock feather accessory", scene: "celebrating beside a small decorated dahi handi and flower garlands", tags: ["kids", "dahi handi", "peacock"] },
  ],
};

export type DemoPrompt = {
  id: string;
  slug: string;
  title: string;
  promptText: string;
  negativePrompt: string;
  exampleImageUrl: string;
  aspectRatio: string;
  subjectType: string;
  style: string;
  worksBestWith: string[];
  isPremium: boolean;
  isFeatured: boolean;
  status: string;
  copyCount: number;
  viewCount: number;
  tags: string[];
  festival: FestivalInfo;
  author: { name: string | null; email: string } | null;
  createdAt: string;
};

export const demoPrompts: DemoPrompt[] = festivals.flatMap((festival) =>
  (promptIdeas[festival.slug] ?? []).map((idea, index) => {
    const slug = `${festival.slug}-${idea.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    return {
      id: slug,
      slug,
      title: idea.title,
      promptText: `${FACE_LOCK} Create a photorealistic, natural-looking Indian festival portrait. The subject wears ${idea.outfit}. The scene is ${idea.scene}. Use warm golden cinematic lighting, realistic Indian skin texture, refined editorial portrait photography and a softly detailed background. Keep the person's identity natural and recognizable. Compose for Instagram at a 4:5 aspect ratio.`,
      negativePrompt: NEGATIVE_PROMPT,
      exampleImageUrl: festival.heroImageUrl,
      aspectRatio: "4:5",
      subjectType: idea.subject,
      style: index === 0 ? "CINEMATIC" : index === 1 ? "TRADITIONAL" : index === 2 ? "EDITORIAL" : "TRADITIONAL",
      worksBestWith: ["ChatGPT", "Gemini", "Midjourney"],
      isPremium: false,
      isFeatured: index < 2,
      status: "APPROVED",
      copyCount: 85 - index * 13 + festival.sortOrder * 2,
      viewCount: 420 - index * 45 + festival.sortOrder * 10,
      tags: idea.tags,
      festival,
      author: null,
      createdAt: new Date(Date.now() - (festival.sortOrder * 7 + index) * 86400000).toISOString(),
    };
  }),
);

export function getDemoPrompt(slug: string): DemoPrompt | undefined {
  return demoPrompts.find((prompt) => prompt.slug === slug);
}
