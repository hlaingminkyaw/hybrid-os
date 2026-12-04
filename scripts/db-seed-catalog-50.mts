// Idempotent seed adding 9 more Myanmar Online Shops + 50 realistic products: `npm run db:seed:50`
import crypto from "node:crypto";
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { hashPassword } from "better-auth/crypto";

config({ path: ".env.local", quiet: true });

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("✗ DATABASE_URL is missing in .env.local");
  process.exit(1);
}

const sql = neon(url);

const SHARED_PASSWORD_HASH = await hashPassword("Seller123!");

async function upsertSellerAndShop(shop: {
  email: string;
  ownerName: string;
  phone: string;
  name: string;
  slug: string;
  bio: string;
  logoUrl: string;
  region: string;
  township: string;
  messenger: string;
  isVerified: boolean;
  directContactDays: number | null;
}): Promise<string> {
  let userId: string;
  const existingUser = await sql`
    select id from users where lower(email) = ${shop.email.toLowerCase()} limit 1
  `;

  if (existingUser.length > 0) {
    userId = String(existingUser[0].id);
  } else {
    userId = `demo_${crypto.randomBytes(8).toString("hex")}`;
    const accId = `acc_${crypto.randomBytes(8).toString("hex")}`;
    await sql`
      insert into users (id, name, email, email_verified, phone_number, phone_number_verified, role)
      values (${userId}, ${shop.ownerName}, ${shop.email.toLowerCase()}, true, ${shop.phone}, true, 'SELLER')
    `;
    await sql`
      insert into accounts (id, account_id, provider_id, user_id, password)
      values (${accId}, ${userId}, 'credential', ${userId}, ${SHARED_PASSWORD_HASH})
    `;
  }

  const unlockedUntil =
    shop.directContactDays !== null
      ? new Date(Date.now() + shop.directContactDays * 86400 * 1000)
      : null;

  const existingShop = await sql`
    select id from shops where slug = ${shop.slug} limit 1
  `;

  if (existingShop.length > 0) {
    const shopId = String(existingShop[0].id);
    await sql`
      update shops
      set name = ${shop.name}, bio = ${shop.bio}, logo_url = ${shop.logoUrl},
          region = ${shop.region}, township = ${shop.township},
          messenger_url = ${shop.messenger}, viber_phone = ${shop.phone}, phone = ${shop.phone},
          is_verified = ${shop.isVerified}, direct_contact_unlocked_until = ${unlockedUntil},
          updated_at = now()
      where id = ${shopId}
    `;
    return shopId;
  }

  const [created] = await sql`
    insert into shops (
      owner_id, name, slug, bio, logo_url, region, township,
      messenger_url, viber_phone, phone, is_verified, direct_contact_unlocked_until
    )
    values (
      ${userId}, ${shop.name}, ${shop.slug}, ${shop.bio}, ${shop.logoUrl},
      ${shop.region}, ${shop.township}, ${shop.messenger}, ${shop.phone}, ${shop.phone},
      ${shop.isVerified}, ${unlockedUntil}
    )
    returning id
  `;
  return String(created.id);
}

// 9 New Realistic Myanmar Online Shops
const SHOPS_CONFIG = [
  {
    key: "inya",
    email: "inya.streetwear@hybridos.mm",
    ownerName: "Ko Min Khant",
    phone: "+959795100101",
    name: "CloudNine Wear (Demo)",
    slug: "cloudnine-wear-demo",
    bio: "Hoodie, Cargo Pants, Sneakers နှင့် လူငယ်စတိုင် Streetwear အဝတ်အထည်များ — ရန်ကုန်မြို့တွင်း နေ့ချင်းပို့။",
    logoUrl: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=300&q=80",
    region: "Yangon",
    township: "Sanchaung (စမ်းချောင်း)",
    messenger: "https://m.me/hybridos.demo.cloudnine",
    isVerified: true,
    directContactDays: 30,
  },
  {
    key: "taunggyi",
    email: "taunggyi.organic@hybridos.mm",
    ownerName: "Ma Nan Kham",
    phone: "+959795100102",
    name: "PineBreeze Pantry (Demo)",
    slug: "pinebreeze-pantry-demo",
    bio: "ရှမ်းပြည်နယ်ထွက် သဘာဝပျားရည်၊ ကော်ဖီမှုန့်၊ လက်ဖက်ခြောက်နှင့် သစ်သီးခြောက်စစ်စစ်များ။",
    logoUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80",
    region: "Shan",
    township: "Taunggyi (တောင်ကြီး)",
    messenger: "https://m.me/hybridos.demo.pinebreeze",
    isVerified: true,
    directContactDays: 30,
  },
  {
    key: "mandalaySilk",
    email: "mdy.silk@hybridos.mm",
    ownerName: "Daw Khin Mar",
    phone: "+959795100103",
    name: "LoomCraft Atelier (Demo)",
    slug: "loomcraft-demo-atelier",
    bio: "အမရပူရ ချိတ်လုံချည်၊ ပိုးပုဆိုး၊ ချည်ထည်မြန်မာဝတ်စုံများကို စက်ရုံဈေးဖြင့် ရောင်းချပေးနေပါသည်။",
    logoUrl: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=300&q=80",
    region: "Mandalay",
    township: "Mahaaungmyay (မဟာအောင်မြေ)",
    messenger: "https://m.me/hybridos.demo.loomcraft",
    isVerified: true,
    directContactDays: 30,
  },
  {
    key: "littleStar",
    email: "littlestar.baby@hybridos.mm",
    ownerName: "Ma Ei Phyu",
    phone: "+959795100104",
    name: "BambiCloud Baby (Demo)",
    slug: "bambicloud-baby-demo",
    bio: "မွေးကင်းစမှ ၅ နှစ်အထိ ကလေးအဝတ်အထည်၊ နို့ဘူး၊ Diaper Bag နှင့် မေမေအသုံးအဆောင် စုံလင်စွာ ရရှိနိုင်ပါသည်။",
    logoUrl: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=300&q=80",
    region: "Yangon",
    township: "Bahan (ဗဟန်း)",
    messenger: "https://m.me/hybridos.demo.bambicloud",
    isVerified: true,
    directContactDays: 30,
  },
  {
    key: "baganHome",
    email: "bagan.home@hybridos.mm",
    ownerName: "U Zaw Win",
    phone: "+959795100105",
    name: "Sunbeam Nest (Demo)",
    slug: "sunbeam-nest-demo",
    bio: "အိမ်တွင်းအလှဆင်ပစ္စည်း၊ မီးဖိုချောင်သုံးပစ္စည်းနှင့် သန့်ရှင်းရေးသုံး စမတ်ပစ္စည်းများ။",
    logoUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=300&q=80",
    region: "Naypyidaw",
    township: "Zabuthiri (ဇမ္ဗူသီရိ)",
    messenger: "https://m.me/hybridos.demo.sunbeam",
    isVerified: false,
    directContactDays: null,
  },
  {
    key: "mawlamyine",
    email: "mlm.snacks@hybridos.mm",
    ownerName: "Ma Mi Mon",
    phone: "+959795100106",
    name: "RiverBreeze Bites (Demo)",
    slug: "riverbreeze-bites-demo",
    bio: "မွန်ပြည်နယ်ထွက် ငါးပိကြော်၊ ယိုစုံ၊ ဒူးရင်းယိုနှင့် အိမ်လုပ်သရေစာမုန့်များ။",
    logoUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=300&q=80",
    region: "Mon",
    township: "Mawlamyine (မော်လမြိုင်)",
    messenger: "https://m.me/hybridos.demo.riverbreeze",
    isVerified: false,
    directContactDays: null,
  },
  {
    key: "kbeauty",
    email: "ygn.kbeauty@hybridos.mm",
    ownerName: "Ma Hnin Wai",
    phone: "+959795100107",
    name: "Dewdrop Glow (Demo)",
    slug: "dewdrop-glow-demo",
    bio: "100% Authentic Korean Skincare — Sunscreen, Cleanser, Toner, Sheet Mask များ တိုက်ရိုက်တင်သွင်းရောင်းချသည်။",
    logoUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=300&q=80",
    region: "Yangon",
    township: "Yankin (ရန်ကင်း)",
    messenger: "https://m.me/hybridos.demo.dewdrop",
    isVerified: true,
    directContactDays: 30,
  },
  {
    key: "pathein",
    email: "pathein.craft@hybridos.mm",
    ownerName: "Ko Aung Myo",
    phone: "+959795100108",
    name: "WovenLeaf Studio (Demo)",
    slug: "wovenleaf-studio-demo",
    bio: "ပုသိမ်ထီး၊ ကြိမ်လက်ဆွဲအိတ်၊ ကျောပိုးအိတ်နှင့် မြန်မာ့လက်မှု လက်ဆောင်ပစ္စည်းများ။",
    logoUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=300&q=80",
    region: "Ayeyarwady",
    township: "Pathein (ပုသိမ်)",
    messenger: "https://m.me/hybridos.demo.wovenleaf",
    isVerified: false,
    directContactDays: null,
  },
  {
    key: "techzone",
    email: "techzone.mm@hybridos.mm",
    ownerName: "Ko Htet Aung",
    phone: "+959795100109",
    name: "VoltSpark Gear (Demo)",
    slug: "voltspark-demo-gear",
    bio: "Mechanical Keyboard, Gaming Mouse, Laptop Stand, Solar Power Station နှင့် IT ပစ္စည်းမျိုးစုံ။",
    logoUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=300&q=80",
    region: "Mandalay",
    township: "Chanmyathazi (ချမ်းမြသာစည်)",
    messenger: "https://m.me/hybridos.demo.voltspark",
    isVerified: true,
    directContactDays: 30,
  },
] as const;

const shopIds = new Map<string, string>();
for (const s of SHOPS_CONFIG) {
  const id = await upsertSellerAndShop(s);
  shopIds.set(s.key, id);
}

const catRows = await sql`select id, slug from categories`;
const catBySlug = new Map<string, string>(
  catRows.map((c) => [String(c.slug), String(c.id)]),
);

// Curated verified Unsplash images by category for fast, reliable loading
const IMG = {
  hoodie: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
  jacket: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80",
  jeans: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80",
  shirt: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
  dress: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80",
  sneakers: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
  fabric: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80",
  skincare: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80",
  cream: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=800&q=80",
  makeup: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80",
  perfume: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80",
  earbuds: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
  headphones: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  watch: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
  keyboard: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
  mouse: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80",
  powerbank: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80",
  speaker: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80",
  coffee: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80",
  tea: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80",
  honey: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80",
  snacks: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80",
  lamp: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
  tumbler: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
  homeDecor: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
  mug: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80",
  baby: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80",
  teddy: "https://images.unsplash.com/photo-1559715541-5daf8a0296d0?auto=format&fit=crop&w=800&q=80",
  bag: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
  backpack: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
  sunglasses: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
  notebook: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=800&q=80",
};

type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "PREORDER";
type HybridMode = "IN_PLATFORM" | "DIRECT_CONTACT" | "HYBRID";

const FIFTY_PRODUCTS: Array<{
  shopKey: string;
  cat: string;
  slug: string;
  title: string;
  priceMmk: number;
  stock: StockStatus;
  img: string;
  tags: string[];
  mode: HybridMode;
  boostDays?: number;
  desc: string;
}> = [
  // Inya Streetwear (6 items)
  { shopKey: "inya", cat: "fashion", slug: "inya-heavyweight-hoodie-charcoal", title: "Heavyweight Fleece Hoodie (Charcoal — M/L/XL)", priceMmk: 32000, stock: "IN_STOCK", img: IMG.hoodie, tags: ["hoodie", "streetwear", "winter", "အနွေးထည်"], mode: "HYBRID", boostDays: 7, desc: "• 380gsm Heavyweight Cotton Fleece အသားထူ\n• အအေးပိုင်းခရီးသွားဖို့ အထူးသင့်တော်\n• M, L, XL Size စုံရရှိနိုင်" },
  { shopKey: "inya", cat: "fashion", slug: "inya-cargo-joggers-olive", title: "Relaxed Fit Cargo Pants (Olive / Black)", priceMmk: 26500, stock: "IN_STOCK", img: IMG.jeans, tags: ["cargo", "pants", "ဘောင်းဘီ", "streetwear"], mode: "HYBRID", desc: "• ဘေးအိတ် ၆ လုံးပါဝင်သော Cargo ဘောင်းဘီ\n• ခါး 28 မှ 36 အထိ ရရှိနိုင်" },
  { shopKey: "inya", cat: "fashion", slug: "inya-denim-trucker-jacket", title: "Vintage Washed Denim Jacket (Unisex)", priceMmk: 39000, stock: "LOW_STOCK", img: IMG.jacket, tags: ["denim", "jacket", "ဂျင်းဂျာကင်", "unisex"], mode: "HYBRID", desc: "• ဂျင်းအသားကောင်း Vintage Washed စတိုင်\n• ကျား/မ မရွေး စတိုင်ကျကျ ဝတ်နိုင်" },
  { shopKey: "inya", cat: "fashion", slug: "inya-retro-running-sneakers", title: "Retro Chunky Running Sneakers (Size 38-44)", priceMmk: 45000, stock: "IN_STOCK", img: IMG.sneakers, tags: ["sneakers", "shoes", "ဖိနပ်", "running"], mode: "HYBRID", desc: "• Cushion sole ပါဝင်လို့ တစ်နေကုန်စီးလည်း ခြေထောက်မညောင်း\n• Box အပြည့်အစုံဖြင့် ပို့ပေးသည်" },
  { shopKey: "inya", cat: "fashion", slug: "inya-basic-crewneck-pack-2", title: "Essential Cotton T-Shirt 2-Pack (White + Black)", priceMmk: 21000, stock: "IN_STOCK", img: IMG.shirt, tags: ["tshirt", "pack", "တီရှပ်", "cotton"], mode: "HYBRID", desc: "• အဖြူ ၁ ထည် + အမဲ ၁ ထည် စုစုပေါင်း ၂ ထည်တွဲ ဈေးသက်သာ\n• ချွေးစုပ်အားကောင်း 100% Cotton" },
  { shopKey: "inya", cat: "accessories", slug: "inya-uv400-retro-sunglasses", title: "UV400 Polarized Retro Sunglasses", priceMmk: 13500, stock: "IN_STOCK", img: IMG.sunglasses, tags: ["sunglasses", "နေကာမျက်မှန်", "uv400"], mode: "HYBRID", desc: "• နေရောင်ခြည် UV400 ကာကွယ်ပေးသော Polarized မျက်မှန်\n• Hard Case + မျက်မှန်သုတ်အဝတ် ပါဝင်သည်" },

  // Taunggyi Organic Mart (6 items)
  { shopKey: "taunggyi", cat: "food", slug: "shan-wild-forest-honey-500ml", title: "ရှမ်းပြည်နယ် တောပျားရည်စစ်စစ် (500ml ဖန်ပုလင်း)", priceMmk: 14500, stock: "IN_STOCK", img: IMG.honey, tags: ["honey", "organic", "ပျားရည်", "ရှမ်းပြည်"], mode: "HYBRID", boostDays: 7, desc: "• သကြားမရောသော တောင်ကြီးတောပျားရည်စစ်စစ်\n• မနက်တိုင်း ရေနွေးနဲ့သောက်ရင် ကျန်းမာရေးကောင်းစေသည်" },
  { shopKey: "taunggyi", cat: "food", slug: "ywangan-arabica-coffee-250g", title: "ရွာငံ Arabica ကော်ဖီမှုန့် စစ်စစ် (Medium Roast 250g)", priceMmk: 11500, stock: "IN_STOCK", img: IMG.coffee, tags: ["coffee", "ywangan", "ကော်ဖီ", "arabica"], mode: "HYBRID", desc: "• ရှမ်းပြည်နယ် ရွာငံဒေသထွက် Single Origin Arabica\n• Drip, French Press, Moka Pot အားလုံးနဲ့ ဖျော်သောက်နိုင်" },
  { shopKey: "taunggyi", cat: "food", slug: "pindaya-green-tea-leaves-300g", title: "ပင်းတယ လက်ဖက်ခြောက်ညွန့် (Organic Green Tea 300g)", priceMmk: 8500, stock: "IN_STOCK", img: IMG.tea, tags: ["green tea", "လက်ဖက်ခြောက်", "pindaya", "organic"], mode: "HYBRID", desc: "• မွှေးကြိုင်ချိုအေးသော ပင်းတယလက်ဖက်ခြောက်\n• လက်ဆောင်ပေးရန်လည်း အထူးသင့်တော်" },
  { shopKey: "taunggyi", cat: "food", slug: "shan-dried-mango-200g", title: "သဘာဝ သရက်သီးခြောက် (သကြားမပါ — 200g)", priceMmk: 6000, stock: "IN_STOCK", img: IMG.snacks, tags: ["dried fruit", "mango", "သရက်သီးခြောက်", "မုန့်"], mode: "HYBRID", desc: "• သဘာဝအချိုအရသာအတိုင်း အခြောက်ခံထားသော သရက်သီးခြောက်\n• ရုံးမှာ စားဖို့ အရမ်းကောင်း" },
  { shopKey: "taunggyi", cat: "food", slug: "taunggyi-macadamia-nuts-250g", title: "တောင်ကြီး မက္ကဒေးမီးယားစေ့ လှော်ပြီး (250g)", priceMmk: 19000, stock: "LOW_STOCK", img: IMG.snacks, tags: ["macadamia", "nuts", "မက္ကဒေးမီးယား", "ကျန်းမာရေး"], mode: "HYBRID", desc: "• ကြွပ်ရွမွှေးကြိုင်သော ရှမ်းပြည်ထွက် Macadamia စေ့\n• အခွံခွာပြီး အသင့်စားနိုင်" },
  { shopKey: "taunggyi", cat: "food", slug: "shan-ginger-honey-tea-jar", title: "ချင်းပျားရည် ကျန်းမာရေးဖျော်ရည်ဘူး (350g)", priceMmk: 9500, stock: "IN_STOCK", img: IMG.honey, tags: ["ginger", "honey", "ချင်းပျားရည်", "gift"], mode: "HYBRID", desc: "• အအေးမိ၊ လည်ချောင်းနာ သက်သာစေသော သဘာဝချင်းပျားရည်\n• မိဘလူကြီးများအတွက် မွေးနေ့လက်ဆောင် အထူးကောင်း" },

  // Mandalay Silk & Longyi (5 items)
  { shopKey: "mandalaySilk", cat: "fashion", slug: "amarapura-acheik-longyi-pink", title: "အမရပူရ ချိတ်လုံချည် (ပန်းရောင်နု — ၂ ကိုက်)", priceMmk: 42000, stock: "IN_STOCK", img: IMG.fabric, tags: ["longyi", "acheik", "ချိတ်လုံချည်", "မြန်မာဝတ်စုံ"], mode: "HYBRID", boostDays: 7, desc: "• အမရပူရ လက်ရက်ချိတ်လုံချည် အသားအိ\n• မင်္ဂလာဆောင်၊ အလှူပွဲများအတွက် ကျက်သရေရှိလှပ" },
  { shopKey: "mandalaySilk", cat: "fashion", slug: "mens-mandalay-silk-paso", title: "မန္တလေး ပိုးပုဆိုး (အမျိုးသားဝတ် — Gift Box ပါ)", priceMmk: 38000, stock: "IN_STOCK", img: IMG.fabric, tags: ["paso", "silk", "ပုဆိုး", "အမျိုးသားဝတ်"], mode: "HYBRID", desc: "• ပွဲတက် ပိုးပုဆိုးအသားကောင်း\n• Gift Box လှလှလေးနဲ့ ထည့်ပေးလို့ လက်ဆောင်ပေးဖို့ အဆင်ပြေ" },
  { shopKey: "mandalaySilk", cat: "fashion", slug: "cotton-yaw-htamein-everyday", title: "ယောထဘီ ချည်သားစစ် (နေ့စဉ်ဝတ် — အရောင်စုံ)", priceMmk: 13000, stock: "IN_STOCK", img: IMG.dress, tags: ["htamein", "cotton", "ယောထဘီ", "ရုံးဝတ်"], mode: "HYBRID", desc: "• အသားအေးပြီး အရောင်မကျွတ်သော ယောချည်ထဘီ\n• ရုံးဝတ်၊ ကျောင်းဝတ် နေ့စဉ်ဝတ်ရန် အထူးသင့်တော်" },
  { shopKey: "mandalaySilk", cat: "fashion", slug: "burmese-lace-blouse-ivory", title: "မြန်မာရင်ဖုံး ဇာအင်္ကျီ (Ivory — S/M/L)", priceMmk: 22000, stock: "IN_STOCK", img: IMG.dress, tags: ["blouse", "lace", "ရင်ဖုံးအင်္ကျီ", "မြန်မာဝတ်စုံ"], mode: "HYBRID", desc: "• ချိတ်လုံချည်နဲ့ တွဲဝတ်ရန် နူးညံ့လှပသော ဇာရင်ဖုံးအင်္ကျီ\n• S, M, L ရရှိနိုင်ပါသည်" },
  { shopKey: "mandalaySilk", cat: "fashion", slug: "mens-cotton-taikpon-navy", title: "ချည်သား တိုက်ပုံအင်္ကျီ (Navy Blue — M/L/XL)", priceMmk: 28000, stock: "PREORDER", img: IMG.jacket, tags: ["taikpon", "တိုက်ပုံ", "အမျိုးသားဝတ်", "ပွဲတက်"], mode: "HYBRID", desc: "• ချုပ်သားသပ်ရပ်ပြီး ဝတ်ရတာ ပေါ့ပါးသော ချည်တိုက်ပုံ\n• ၃ ရက်အတွင်း ပို့ဆောင်ပေးသည်" },

  // Little Star Mom & Baby (6 items)
  { shopKey: "littleStar", cat: "mom-baby", slug: "newborn-organic-cotton-gift-set", title: "မွေးကင်းစ ကလေး 100% Cotton ဝတ်စုံ ၅ ထည်တွဲ Gift Set", priceMmk: 24000, stock: "IN_STOCK", img: IMG.baby, tags: ["baby", "newborn", "gift", "ကလေးအဝတ်အထည်", "မွေးနေ့လက်ဆောင်"], mode: "HYBRID", boostDays: 7, desc: "• ကလေးအသားအရေ မယားယံစေတဲ့ Organic Cotton ၅ ထည်တွဲ\n• မွေးနေ့လက်ဆောင် / ကလေးမွေးလက်ဆောင် Box ပါဝင်သည်" },
  { shopKey: "littleStar", cat: "mom-baby", slug: "anti-colic-ppsu-baby-bottle-240ml", title: "PPSU Anti-Colic ကလေးနို့ဘူး (240ml — BPA Free)", priceMmk: 12500, stock: "IN_STOCK", img: IMG.baby, tags: ["bottle", "baby", "နို့ဘူး", "bpa free"], mode: "HYBRID", desc: "• အပူဒဏ်ခံနိုင်ပြီး BPA လုံးဝမပါဝင်သော PPSU နို့ဘူး\n• လေမဝင်အောင် Anti-Colic Valve ပါဝင်သည်" },
  { shopKey: "littleStar", cat: "mom-baby", slug: "waterproof-mom-diaper-backpack", title: "Waterproof Diaper Backpack (နို့ဘူးအပူထိန်းအိတ်ပါ)", priceMmk: 29500, stock: "IN_STOCK", img: IMG.backpack, tags: ["diaper bag", "mom", "backpack", "မေမေအိတ်"], mode: "HYBRID", desc: "• အကန့်အများကြီးပါဝင်ပြီး ရေစိုခံသော မေမေကျောပိုးအိတ်\n• ရှေ့ဘက်တွင် နို့ဘူးအပူထိန်းအကန့် ၃ ခု ပါဝင်သည်" },
  { shopKey: "littleStar", cat: "mom-baby", slug: "soft-plush-teddy-bear-40cm", title: "Soft Plush Teddy Bear အရုပ် (40cm — ကလေးလက်ဆောင်)", priceMmk: 14000, stock: "IN_STOCK", img: IMG.teddy, tags: ["teddy", "toy", "gift", "အရုပ်", "မွေးနေ့လက်ဆောင်"], mode: "HYBRID", desc: "• အမွှေးမကျွတ်ဘဲ နူးညံ့အိစက်သော Teddy Bear အရုပ်\n• ကလေးများနှင့် ချစ်သူမွေးနေ့လက်ဆောင် အရမ်းလှ" },
  { shopKey: "littleStar", cat: "mom-baby", slug: "baby-silicone-feeding-set-5pcs", title: "Food-Grade Silicone ကလေးထမင်းစားပန်းကန် Set (5 pcs)", priceMmk: 16500, stock: "IN_STOCK", img: IMG.baby, tags: ["feeding", "silicone", "baby", "ကလေးပန်းကန်"], mode: "HYBRID", desc: "• စားပွဲမှာ ကပ်နေတဲ့ Suction Plate + ဇွန်း + Bib ၅ မျိုးတွဲ\n• ကျကွဲမှာ မပူရတော့ပါ" },
  { shopKey: "littleStar", cat: "mom-baby", slug: "kids-cotton-pajama-set", title: "ကလေးညအိပ်ဝတ်စုံ Cotton (အသက် ၂–၅ နှစ်)", priceMmk: 11000, stock: "IN_STOCK", img: IMG.baby, tags: ["pajama", "kids", "ကလေးညအိပ်ဝတ်စုံ"], mode: "HYBRID", desc: "• အသားအေးပြီး ချွေးစုပ်ကောင်းသော ကလေးညအိပ်ဝတ်စုံ\n• အရုပ်ပုံလေးတွေနဲ့ ချစ်စရာကောင်း" },

  // Bagan Home & Decor (5 items)
  { shopKey: "baganHome", cat: "home-living", slug: "minimalist-ceramic-coffee-mug-set", title: "Minimalist Ceramic Coffee Mug + Coaster (2 ခွက်တွဲ)", priceMmk: 15500, stock: "IN_STOCK", img: IMG.mug, tags: ["mug", "ceramic", "gift", "ကော်ဖီခွက်", "မွေးနေ့လက်ဆောင်"], mode: "IN_PLATFORM", desc: "• Matte Finish ကြွေကော်ဖီခွက် ၂ ခွက် + သစ်သားခွက်အောက်ခံ\n• အိမ်သစ်တက် / မွေးနေ့လက်ဆောင် အရမ်းသင့်တော်" },
  { shopKey: "baganHome", cat: "home-living", slug: "aromatherapy-scented-candle-lavender", title: "Soy Wax Scented Candle (Lavender & Vanilla — 200g)", priceMmk: 12000, stock: "IN_STOCK", img: IMG.homeDecor, tags: ["candle", "aroma", "gift", "ဖယောင်းတိုင်", "မွေးနေ့လက်ဆောင်"], mode: "IN_PLATFORM", desc: "• စိတ်ဖိစီးမှုပြေပျောက်စေသော သဘာဝ Soy Wax မွှေးဖယောင်းတိုင်\n• နာရီ ၄၀ အထိ ထွန်းနိုင်သည်" },
  { shopKey: "baganHome", cat: "home-living", slug: "foldable-storage-organizer-box-3pcs", title: "အဝတ်အထည်သိမ်း ခေါက်သိမ်း Box ကြီး (3 ခုတွဲ)", priceMmk: 18500, stock: "IN_STOCK", img: IMG.homeDecor, tags: ["storage", "organizer", "အိမ်သုံးပစ္စည်း"], mode: "IN_PLATFORM", desc: "• ဗီရိုထဲ အဝတ်အထည်များ သပ်သပ်ရပ်ရပ် သိမ်းနိုင်\n• ဖုန်ကာအဖုံးနှင့် လက်ကိုင်ပါဝင်သည်" },
  { shopKey: "baganHome", cat: "home-living", slug: "mini-portable-usb-rechargeable-fan", title: "မီးပျက်ချိန်သုံး USB Rechargeable Desk Fan (8000mAh)", priceMmk: 22500, stock: "IN_STOCK", img: IMG.lamp, tags: ["fan", "rechargeable", "မီးပျက်", "ပန်ကာ"], mode: "IN_PLATFORM", desc: "• တစ်ခါအားသွင်းရင် ၁၀ နာရီအထိ ဖွင့်နိုင်သော ပန်ကာ\n• အသံတိတ်ပြီး လေအား ၄ ဆင့် ချိန်နိုင်" },
  { shopKey: "baganHome", cat: "home-living", slug: "vacuum-flask-thermos-1200ml", title: "Stainless Steel ရေနွေးဓာတ်ဘူး 1.2L (၂၄ နာရီ အပူခံ)", priceMmk: 21000, stock: "IN_STOCK", img: IMG.tumbler, tags: ["thermos", "flask", "ဓာတ်ဘူး", "အိမ်သုံးပစ္စည်း"], mode: "IN_PLATFORM", desc: "• 316 Stainless Steel အပူ/အအေး ၂၄ နာရီခံ ဓာတ်ဘူး\n• ခရီးသွား/ရုံးသုံး အထူးအဆင်ပြေ" },

  // Mawlamyine Snacks House (5 items)
  { shopKey: "mawlamyine", cat: "food", slug: "mawlamyine-durian-jam-300g", title: "မော်လမြိုင် ဒူးရင်းယိုစစ်စစ် (300g ဘူး)", priceMmk: 8500, stock: "IN_STOCK", img: IMG.snacks, tags: ["durian", "jam", "ဒူးရင်းယို", "မော်လမြိုင်", "မုန့်"], mode: "IN_PLATFORM", desc: "• မွန်ပြည်နယ် ဒူးရင်းသီးစစ်စစ်နဲ့ ကျိုထားသော မွှေးကြိုင်ဒူးရင်းယို\n• တာရှည်ခံဆေး မပါဝင်ပါ" },
  { shopKey: "mawlamyine", cat: "food", slug: "crispy-balachaung-shrimp-250g", title: "ပုစွန်ခြောက် ဗလာချောင်ကြော် ရှူးရှဲ (250g)", priceMmk: 7500, stock: "IN_STOCK", img: IMG.snacks, tags: ["balachaung", "shrimp", "ဗလာချောင်ကြော်", "အစားအသောက်"], mode: "IN_PLATFORM", desc: "• ပုစွန်ခြောက်အများကြီးပါပြီး ထမင်းမြိန်စေသော ဗလာချောင်ကြော်\n• နိုင်ငံခြားပြန်များအတွက် လေလုံထုပ်ပိုးပေးသည်" },
  { shopKey: "mawlamyine", cat: "food", slug: "mon-banana-chips-crispy-2pack", title: "မော်လမြိုင် ငှက်ပျောကြော် ကြွပ်ကြွပ် (2 ထုပ်တွဲ)", priceMmk: 4500, stock: "IN_STOCK", img: IMG.snacks, tags: ["banana chips", "snacks", "ငှက်ပျောကြော်", "မုန့်"], mode: "IN_PLATFORM", desc: "• ဆီမအီဘဲ ကြွပ်ရွနေသော ငှက်ပျောကြော် ၂ ထုပ်တွဲ\n• အချိုနှင့် အငန် ရွေးချယ်နိုင်" },
  { shopKey: "mawlamyine", cat: "food", slug: "tamarind-candy-sweet-sour-pack", title: "မန်ကျည်းသီး ချိုချဉ်ထုပ် (300g)", priceMmk: 3500, stock: "IN_STOCK", img: IMG.snacks, tags: ["tamarind", "candy", "မန်ကျည်းသီး", "မုန့်"], mode: "IN_PLATFORM", desc: "• ချိုချဉ်အရသာ ခံတွင်းရှင်းစေသော မန်ကျည်းသီးယိုထုပ်" },
  { shopKey: "mawlamyine", cat: "food", slug: "mawlamyine-assorted-snack-box", title: "မော်လမြိုင် ဒေသထွက် မုန့်စုံ Gift Box (5 မျိုး)", priceMmk: 22000, stock: "IN_STOCK", img: IMG.snacks, tags: ["gift box", "snacks", "မော်လမြိုင်", "မွေးနေ့လက်ဆောင်"], mode: "IN_PLATFORM", desc: "• ဒူးရင်းယို၊ ဗလာချောင်ကြော်၊ ငှက်ပျောကြော်၊ မန်ကျည်းယို၊ ငါးမုန့်ကြော် ၅ မျိုးစုံ Box" },

  // Yangon K-Beauty Lab (6 items)
  { shopKey: "kbeauty", cat: "beauty", slug: "korean-rice-sunscreen-spf50", title: "Korean Rice Probiotics Sunscreen SPF50+ PA++++ (50ml)", priceMmk: 24500, stock: "IN_STOCK", img: IMG.skincare, tags: ["sunscreen", "kbeauty", "skincare", "နေကာခရင်မ်", "အလှကုန်"], mode: "HYBRID", boostDays: 7, desc: "• မျက်နှာမဖြူဖွေးဘဲ စိမ့်ဝင်မြန်သော Korean SPF50+ Sunscreen\n• Sensitive skin များအတွက်ပါ စိတ်ချစွာ လိမ်းနိုင်" },
  { shopKey: "kbeauty", cat: "beauty", slug: "centella-calming-foam-cleanser", title: "Centella Soothing Foam Cleanser (125ml)", priceMmk: 17500, stock: "IN_STOCK", img: IMG.cream, tags: ["cleanser", "centella", "မျက်နှာသစ်ဆေး", "skincare"], mode: "HYBRID", desc: "• ဝက်ခြံထွက်တတ်သော အသားအရေအတွက် နူးညံ့သော မျက်နှာသစ်ဆေး\n• မျက်နှာမတင်းဘဲ အစိုဓာတ်ထိန်းပေးသည်" },
  { shopKey: "kbeauty", cat: "beauty", slug: "velvet-lip-tint-rose-coral", title: "Korean Velvet Lip Tint (Rose / Coral / Brick Red)", priceMmk: 13500, stock: "IN_STOCK", img: IMG.makeup, tags: ["lipstick", "lip tint", "နှုတ်ခမ်းနီ", "makeup"], mode: "HYBRID", desc: "• နှုတ်ခမ်းမခြောက်ဘဲ တစ်နေကုန်ခံသော Velvet Lip Tint\n• အရောင် ၃ မျိုး ရွေးချယ်နိုင်" },
  { shopKey: "kbeauty", cat: "beauty", slug: "hyaluronic-sheet-mask-10pack", title: "Hyaluronic Acid Hydrating Sheet Mask (10 ချပ်တွဲ)", priceMmk: 14000, stock: "IN_STOCK", img: IMG.cream, tags: ["sheet mask", "hydrating", "mask", "skincare"], mode: "HYBRID", desc: "• အသားအရေ ရေဓာတ်ဖြည့်ပေးသော Korean Sheet Mask ၁၀ ချပ်တွဲ\n• ၁ ချပ် ၁,၄၀၀ ကျပ်သာ ကျသင့်" },
  { shopKey: "kbeauty", cat: "beauty", slug: "floral-eau-de-parfum-50ml", title: "Soft Floral Eau De Parfum (50ml — ကြာရှည်ခံ ရေမွှေး)", priceMmk: 29000, stock: "LOW_STOCK", img: IMG.perfume, tags: ["perfume", "fragrance", "ရေမွှေး", "မွေးနေ့လက်ဆောင်"], mode: "HYBRID", desc: "• ပန်းရနံ့သင်းသင်းလေးနဲ့ ၈ နာရီအထိ မွှေးနေမယ့် ရေမွှေး\n• မွေးနေ့လက်ဆောင်အတွက် Box အလှပါဝင်သည်" },
  { shopKey: "kbeauty", cat: "beauty", slug: "niacinamide-pore-toner-200ml", title: "Niacinamide 5% Pore Tightening Toner (200ml)", priceMmk: 19500, stock: "IN_STOCK", img: IMG.skincare, tags: ["toner", "niacinamide", "skincare", "အလှကုန်"], mode: "HYBRID", desc: "• ချွေးပေါက်ကျဉ်းပြီး အသားအရေ ညီညာကြည်လင်စေသော Toner" },

  // Pathein Craft & Bags (5 items)
  { shopKey: "pathein", cat: "accessories", slug: "handmade-rattan-round-sling-bag", title: "လက်ရက် ကြိမ်ဘေးလွယ်အိတ် (Handmade Rattan Bag)", priceMmk: 18000, stock: "IN_STOCK", img: IMG.bag, tags: ["rattan bag", "handmade", "ကြိမ်အိတ်", "ပုသိမ်", "gift"], mode: "IN_PLATFORM", desc: "• ခရီးသွား၊ ကမ်းခြေသွား ဓာတ်ပုံရိုက်ရင် အရမ်းလှတဲ့ ကြိမ်အိတ်\n• အတွင်းခံအဝတ်နှင့် ဇစ်ပါဝင်သည်" },
  { shopKey: "pathein", cat: "accessories", slug: "canvas-laptop-backpack-15inch", title: "Water-Resistant Canvas Laptop Backpack (15.6\")", priceMmk: 27000, stock: "IN_STOCK", img: IMG.backpack, tags: ["backpack", "laptop bag", "ကျောပိုးအိတ်"], mode: "IN_PLATFORM", desc: "• Laptop 15.6\" အထိ ထည့်နိုင်သော ရေစိုခံ ကျောပိုးအိတ်\n• ကျောင်းသား/ရုံးသမားများအတွက် အထူးသင့်တော်" },
  { shopKey: "pathein", cat: "accessories", slug: "leather-rfid-mens-wallet-gift", title: "Genuine Leather Men's Bifold Wallet (Gift Box ပါ)", priceMmk: 16000, stock: "IN_STOCK", img: IMG.bag, tags: ["wallet", "leather", "ပိုက်ဆံအိတ်", "မွေးနေ့လက်ဆောင်"], mode: "IN_PLATFORM", desc: "• သားရေစစ် အမျိုးသားပိုက်ဆံအိတ် + Gift Box\n• ချစ်သူ/အဖေ မွေးနေ့လက်ဆောင် အရမ်းသင့်တော်" },
  { shopKey: "pathein", cat: "other", slug: "pathein-handpainted-umbrella", title: "ပုသိမ်ထီး လက်ရေးပန်းချီ (အလှဆင် / ဓာတ်ပုံရိုက်ရန်)", priceMmk: 14500, stock: "IN_STOCK", img: IMG.homeDecor, tags: ["pathein umbrella", "ပုသိမ်ထီး", "လက်မှု", "gift"], mode: "IN_PLATFORM", desc: "• မြန်မာ့ရိုးရာ လက်ရေးပန်းချီ ပုသိမ်ထီးစစ်စစ်\n• အရောင်အမျိုးမျိုး ရွေးချယ်နိုင်" },
  { shopKey: "pathein", cat: "other", slug: "premium-hardcover-planner-notebook", title: "A5 Hardcover Daily Planner Notebook + Gel Pen", priceMmk: 7500, stock: "IN_STOCK", img: IMG.notebook, tags: ["notebook", "planner", "စာအုပ်", "stationery"], mode: "IN_PLATFORM", desc: "• စက္ကူသားထူ 100gsm A5 Daily Planner မှတ်စုစာအုပ်\n• Gel Pen ၁ ချောင်း လက်ဆောင်ပါဝင်သည်" },

  // TechZone Myanmar (6 items)
  { shopKey: "techzone", cat: "electronics", slug: "wireless-mechanical-keyboard-75", title: "75% Wireless Mechanical Keyboard (Hot-Swap RGB)", priceMmk: 78000, stock: "IN_STOCK", img: IMG.keyboard, tags: ["keyboard", "mechanical", "gaming", "ကီးဘုတ်"], mode: "HYBRID", desc: "• Bluetooth 5.0 / 2.4G / Type-C ၃ မျိုးချိတ်နိုင်\n• Linear Switch အသံငြိမ့်ပြီး စာရိုက်ရတာ အရမ်းကောင်း" },
  { shopKey: "techzone", cat: "electronics", slug: "silent-wireless-ergonomic-mouse", title: "Silent Wireless Ergonomic Mouse (Rechargeable)", priceMmk: 18500, stock: "IN_STOCK", img: IMG.mouse, tags: ["mouse", "wireless", "မောက်စ်", "office"], mode: "HYBRID", desc: "• Click အသံတိတ်လို့ ရုံးနှင့် စာကြည့်တိုက်မှာ သုံးရန် အဆင်ပြေ\n• Type-C အားသွင်းစနစ်" },
  { shopKey: "techzone", cat: "electronics", slug: "over-ear-bluetooth-headphones-anc", title: "Studio ANC Over-Ear Bluetooth Headphones (40H Battery)", priceMmk: 62000, stock: "IN_STOCK", img: IMG.headphones, tags: ["headphones", "bluetooth", "anc", "နားကြပ်"], mode: "HYBRID", desc: "• ဘက်ထရီ ၄၀ နာရီခံ Over-Ear ANC နားကြပ်\n• နားရွက်မနာစေသော Memory Foam Earcups" },
  { shopKey: "techzone", cat: "electronics", slug: "mini-waterproof-bluetooth-speaker", title: "Portable Waterproof Bluetooth Speaker (IPX6 Bass)", priceMmk: 34000, stock: "IN_STOCK", img: IMG.speaker, tags: ["speaker", "bluetooth", "စပီကာ", "music"], mode: "HYBRID", desc: "• ရေစိုခံ IPX6 + Deep Bass အသံကျယ်ကြည်လင်\n• ခရီးသွား/ကမ်းခြေယူသွားဖို့ အရမ်းမိုက်" },
  { shopKey: "techzone", cat: "electronics", slug: "mini-ups-wifi-router-backup-10400mah", title: "Wi-Fi Router Mini UPS 10,400mAh (မီးပျက်လည်း Wi-Fi မပြတ်)", priceMmk: 39500, stock: "IN_STOCK", img: IMG.powerbank, tags: ["mini ups", "wifi", "router", "မီးပျက်", "powerbank"], mode: "HYBRID", desc: "• မီးပျက်ချိန် Wi-Fi Router ကို ၆–၈ နာရီ ဆက်ဖွင့်ပေးနိုင်\n• 9V / 12V / PoE Output အစုံပါဝင်သည်" },
  { shopKey: "techzone", cat: "electronics", slug: "gan-65w-3port-fast-charger", title: "65W GaN 3-Port Fast Charger (Laptop + Phone)", priceMmk: 29500, stock: "IN_STOCK", img: IMG.powerbank, tags: ["charger", "gan", "65w", "fast charge", "အားသွင်းခေါင်း"], mode: "HYBRID", desc: "• MacBook / Laptop + ဖုန်း ၂ လုံး တပြိုင်နက် အားသွင်းနိုင်\n• အရွယ်သေးပြီး အပူမတက်သော GaN နည်းပညာ" },
];

let insertedOrUpdated = 0;
for (const p of FIFTY_PRODUCTS) {
  const shopId = shopIds.get(p.shopKey);
  if (!shopId) continue;
  const categoryId = catBySlug.get(p.cat) ?? null;
  const boostedUntil = p.boostDays
    ? new Date(Date.now() + p.boostDays * 86400 * 1000)
    : null;

  const existing = await sql`select id from products where slug = ${p.slug} limit 1`;
  if (existing.length > 0) {
    await sql`
      update products
      set title = ${p.title}, description = ${p.desc}, price_mmk = ${p.priceMmk},
          category_id = ${categoryId}, stock_status = ${p.stock},
          images = ${[p.img]}, tags = ${p.tags}, hybrid_mode = ${p.mode},
          is_published = true, is_hidden = false, boosted_until = ${boostedUntil},
          updated_at = now()
      where id = ${existing[0].id}
    `;
  } else {
    await sql`
      insert into products (
        shop_id, category_id, title, slug, description, price_mmk,
        stock_status, images, tags, hybrid_mode, is_published, is_hidden, boosted_until
      )
      values (
        ${shopId}, ${categoryId}, ${p.title}, ${p.slug}, ${p.desc}, ${p.priceMmk},
        ${p.stock}, ${[p.img]}, ${p.tags}, ${p.mode}, true, false, ${boostedUntil}
      )
    `;
  }
  insertedOrUpdated += 1;
}

const [{ totalShops }] = await sql`select count(*)::int as "totalShops" from shops`;
const [{ totalProducts }] = await sql`select count(*)::int as "totalProducts" from products where is_published = true and is_hidden = false`;

console.log(`✓ Added/updated ${SHOPS_CONFIG.length} shops and ${insertedOrUpdated} products!`);
console.log(`✓ Database totals → Shops: ${totalShops}, Public Products: ${totalProducts}`);
