// Idempotent realistic Myanmar demo data seed: `npm run db:seed:demo`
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

// 1. Ensure demo users exist with real Better Auth credential accounts
async function upsertDemoUser(params: {
  email: string;
  name: string;
  password: string;
  role: "BUYER" | "SELLER" | "ADMIN";
  phoneNumber: string;
}): Promise<string> {
  const existing = await sql`
    select id from users where lower(email) = ${params.email.toLowerCase()} limit 1
  `;
  if (existing.length > 0) {
    const id = String(existing[0].id);
    await sql`
      update users
      set role = ${params.role}, name = ${params.name}, updated_at = now()
      where id = ${id}
    `;
    return id;
  }

  const userId = `demo_${crypto.randomBytes(8).toString("hex")}`;
  const accountId = `acc_${crypto.randomBytes(8).toString("hex")}`;
  const passwordHash = await hashPassword(params.password);

  await sql`
    insert into users (id, name, email, email_verified, phone_number, phone_number_verified, role)
    values (${userId}, ${params.name}, ${params.email.toLowerCase()}, true, ${params.phoneNumber}, true, ${params.role})
  `;

  await sql`
    insert into accounts (id, account_id, provider_id, user_id, password)
    values (${accountId}, ${userId}, 'credential', ${userId}, ${passwordHash})
  `;

  return userId;
}

const adminId = await upsertDemoUser({
  email: "admin@hybridos.mm",
  name: "Hybrid OS Admin",
  password: "Admin123!",
  role: "ADMIN",
  phoneNumber: "+959790000001",
});

const sellerMyaId = await upsertDemoUser({
  email: "myafashion@hybridos.mm",
  name: "Ma Mya Thandar",
  password: "Seller123!",
  role: "SELLER",
  phoneNumber: "+959791100101",
});

const sellerGadgetId = await upsertDemoUser({
  email: "yangongadget@hybridos.mm",
  name: "Ko Kyaw Zin",
  password: "Seller123!",
  role: "SELLER",
  phoneNumber: "+959792200202",
});

const sellerShweId = await upsertDemoUser({
  email: "shwebeauty@hybridos.mm",
  name: "Ma Shwe Sin",
  password: "Seller123!",
  role: "SELLER",
  phoneNumber: "+959793300303",
});

const buyerId = await upsertDemoUser({
  email: "buyer@hybridos.mm",
  name: "Su Su Win",
  password: "Buyer123!",
  role: "BUYER",
  phoneNumber: "+959794400404",
});

// 2. Load categories map
const catRows = await sql`select id, slug from categories`;
const catBySlug = new Map<string, string>(
  catRows.map((c) => [String(c.slug), String(c.id)]),
);

// 3. Upsert 3 realistic Myanmar Online Shops
async function upsertShop(params: {
  ownerId: string;
  name: string;
  slug: string;
  bio: string;
  logoUrl: string;
  region: string;
  township: string;
  messengerUrl: string;
  viberPhone: string;
  phone: string;
  isVerified: boolean;
  directContactDays: number | null;
}): Promise<string> {
  const existing = await sql`
    select id from shops where slug = ${params.slug} limit 1
  `;
  const unlockedUntil =
    params.directContactDays !== null
      ? new Date(Date.now() + params.directContactDays * 86400 * 1000)
      : null;

  if (existing.length > 0) {
    const id = String(existing[0].id);
    await sql`
      update shops
      set name = ${params.name},
          bio = ${params.bio},
          logo_url = ${params.logoUrl},
          region = ${params.region},
          township = ${params.township},
          messenger_url = ${params.messengerUrl},
          viber_phone = ${params.viberPhone},
          phone = ${params.phone},
          is_verified = ${params.isVerified},
          direct_contact_unlocked_until = ${unlockedUntil},
          updated_at = now()
      where id = ${id}
    `;
    return id;
  }

  const [created] = await sql`
    insert into shops (
      owner_id, name, slug, bio, logo_url, region, township,
      messenger_url, viber_phone, phone, is_verified, direct_contact_unlocked_until
    )
    values (
      ${params.ownerId}, ${params.name}, ${params.slug}, ${params.bio},
      ${params.logoUrl}, ${params.region}, ${params.township},
      ${params.messengerUrl}, ${params.viberPhone}, ${params.phone},
      ${params.isVerified}, ${unlockedUntil}
    )
    returning id
  `;
  return String(created.id);
}

const myaShopId = await upsertShop({
  ownerId: sellerMyaId,
  name: "Starlight Closet (Demo)",
  slug: "starlight-closet-demo",
  bio: "ကိုရီးယားနှင့် ထိုင်းစတိုင် အမျိုးသမီးဖက်ရှင် အဝတ်အထည်များ — ရန်ကုန်မြို့တွင်း နေ့ချင်းပို့၊ နယ်မြို့များ ကားဂိတ်တင်ပေးပါသည်။",
  logoUrl: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=300&q=80",
  region: "Yangon",
  township: "Hlaing (လှိုင်)",
  messengerUrl: "https://m.me/hybridos.demo.starlight",
  viberPhone: "+959791100101",
  phone: "+959791100101",
  isVerified: true,
  directContactDays: 30,
});

const gadgetShopId = await upsertShop({
  ownerId: sellerGadgetId,
  name: "PixelOrbit Lab (Demo)",
  slug: "pixelorbit-demo-lab",
  bio: "Earbuds, Power Bank, Smart Watch နှင့် ဖုန်းအပိုပစ္စည်း စစ်စစ်များကို အာမခံဖြင့် ရောင်းချပေးနေပါသည်။",
  logoUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=300&q=80",
  region: "Yangon",
  township: "Kamayut (ကမာရွတ်)",
  messengerUrl: "https://m.me/hybridos.demo.pixelorbit",
  viberPhone: "+959792200202",
  phone: "+959792200202",
  isVerified: true,
  directContactDays: 30,
});

const shweShopId = await upsertShop({
  ownerId: sellerShweId,
  name: "Moonpetal Studio (Demo)",
  slug: "moonpetal-demo-studio",
  bio: "သဘာဝသနပ်ခါး၊ Skincare အလှကုန်နှင့် ဒေသထွက် စားသောက်ကုန်များ — Website မှတဆင့် အလွယ်တကူ မှာယူနိုင်ပါသည်။",
  logoUrl: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=300&q=80",
  region: "Mandalay",
  township: "Chanayethazan (ချမ်းအေးသာဇံ)",
  messengerUrl: "https://m.me/hybridos.demo.moonpetal",
  viberPhone: "+959793300303",
  phone: "+959793300303",
  isVerified: false,
  directContactDays: null,
});

// Clean up any test-only imageless demo item from earlier E2E run
await sql`delete from products where slug = 'free-size' and array_length(images, 1) is null`;

// 4. Upsert 12 Realistic Myanmar Marketplace Products
const demoProducts: Array<{
  shopId: string;
  categorySlug: string;
  title: string;
  slug: string;
  description: string;
  priceMmk: number;
  stockStatus: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "PREORDER";
  images: string[];
  tags: string[];
  hybridMode: "IN_PLATFORM" | "DIRECT_CONTACT" | "HYBRID";
  boostDays: number | null;
}> = [
  {
    shopId: myaShopId,
    categorySlug: "fashion",
    title: "ကိုရီးယားစတိုင် အနက်ရောင် ကုတ်အင်္ကျီ (Free Size)",
    slug: "korean-black-coat-free-size",
    description:
      "• အသားနူးညံ့ပြီး ပေါ့ပါးတဲ့ Korean Oversized Black Coat\n• Free Size (Chest 42\" အထိ အေးဆေးဝတ်နိုင်)\n• ရုံးဝတ်၊ အပြင်ထွက် ဘယ်လိုဝတ်ဝတ် စမတ်ကျပါတယ်\n• ရန်ကုန်မြို့တွင်း Cash on Delivery ရရှိပါသည်",
    priceMmk: 25000,
    stockStatus: "IN_STOCK",
    images: [
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80",
    ],
    tags: ["coat", "black coat", "free size", "ကုတ်အင်္ကျီ", "ဖက်ရှင်"],
    hybridMode: "HYBRID",
    boostDays: 7,
  },
  {
    shopId: gadgetShopId,
    categorySlug: "electronics",
    title: "ANC Wireless Bluetooth Earbuds Pro (Warranty 6 Months)",
    slug: "anc-wireless-earbuds-pro",
    description:
      "• Active Noise Cancellation ပါဝင်ပြီး Bass သံကြည်လင်ပြတ်သား\n• တစ်ခါအားသွင်းရင် 24 နာရီအထိ အသုံးပြုနိုင် (Type-C Fast Charge)\n• iPhone / Android အားလုံးနဲ့ ချိတ်ဆက်နိုင်\n• ဆိုင်အာမခံ ၆ လ ပါဝင်ပါသည်",
    priceMmk: 48000,
    stockStatus: "IN_STOCK",
    images: [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=800&q=80",
    ],
    tags: ["earbuds", "bluetooth", "audio", "နားကြပ်", "ဖုန်းပစ္စည်း"],
    hybridMode: "HYBRID",
    boostDays: 7,
  },
  {
    shopId: shweShopId,
    categorySlug: "beauty",
    title: "ရှင်မတောင် သဘာဝ သနပ်ခါးအနှစ်ဘူး (200g)",
    slug: "shinmataung-thanaka-paste-200g",
    description:
      "• ရှင်မတောင် သနပ်ခါးတုံးစစ်စစ်ကို သန့်ရှင်းစွာ သွေးထားသော အနှစ်ဘူး\n• နေလောင်ဒဏ်ကာကွယ်ပြီး အသားအရေ အေးမြစေပါသည်\n• ဓာတုပစ္စည်း လုံးဝမပါဝင်ပါ",
    priceMmk: 6500,
    stockStatus: "IN_STOCK",
    images: [
      "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=800&q=80",
    ],
    tags: ["thanaka", "skincare", "သနပ်ခါး", "အလှကုန်", "natural"],
    hybridMode: "IN_PLATFORM",
    boostDays: 7,
  },
  {
    shopId: gadgetShopId,
    categorySlug: "electronics",
    title: "20,000mAh Fast Charging Power Bank (PD 22.5W)",
    slug: "20000mah-pd-powerbank",
    description:
      "• မီးပျက်ချိန်တိုင်း မရှိမဖြစ် 20,000mAh Power Bank\n• PD 22.5W Fast Charge + LED Battery Display\n• ဖုန်း ၃ လုံး တပြိုင်နက် အားသွင်းနိုင်ပါသည်",
    priceMmk: 36000,
    stockStatus: "IN_STOCK",
    images: [
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80",
    ],
    tags: ["powerbank", "fast charge", "မီးပျက်", "ဖုန်းအားသွင်း"],
    hybridMode: "HYBRID",
    boostDays: null,
  },
  {
    shopId: myaShopId,
    categorySlug: "accessories",
    title: "Minimalist Leather Crossbody Bag (Beige / Black)",
    slug: "minimalist-leather-crossbody-bag",
    description:
      "• PU Leather အသားကောင်း၊ ရေစိုခံပြီး ပေါ့ပါးသော ဘေးလွယ်အိတ်\n• ဖုန်း၊ ပိုက်ဆံအိတ်၊ နှုတ်ခမ်းနီ အစုံထည့်နိုင်\n• အရောင်: Beige နှင့် Black ၂ မျိုးရရှိနိုင်",
    priceMmk: 19500,
    stockStatus: "LOW_STOCK",
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
    ],
    tags: ["bag", "crossbody", "အိတ်", "ဘေးလွယ်အိတ်", "fashion"],
    hybridMode: "HYBRID",
    boostDays: null,
  },
  {
    shopId: myaShopId,
    categorySlug: "fashion",
    title: "Cotton Oversized Graphic T-Shirt (Unisex M/L/XL)",
    slug: "cotton-oversized-tshirt-unisex",
    description:
      "• 100% Cotton အသားအေး၊ ချွေးစုပ်အားကောင်း\n• Unisex ဒီဇိုင်းဖြစ်လို့ ကျား/မ မရွေး ဝတ်နိုင်\n• Size: M, L, XL ရရှိနိုင်ပါသည်",
    priceMmk: 12500,
    stockStatus: "IN_STOCK",
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
    ],
    tags: ["tshirt", "cotton", "unisex", "တီရှပ်", "အဝတ်အထည်"],
    hybridMode: "HYBRID",
    boostDays: null,
  },
  {
    shopId: shweShopId,
    categorySlug: "beauty",
    title: "Hydrating Vitamin C Brightening Serum (30ml)",
    slug: "vitamin-c-brightening-serum-30ml",
    description:
      "• အသားအရေ ကြည်လင်ဝင်းပစေသော Vitamin C + Hyaluronic Acid Serum\n• စေးကပ်မှုမရှိဘဲ စိမ့်ဝင်မြန်ဆန်\n• မနက်/ည နေ့စဉ်လိမ်းနိုင်ပါသည်",
    priceMmk: 18000,
    stockStatus: "IN_STOCK",
    images: [
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80",
    ],
    tags: ["serum", "vitamin c", "skincare", "အလှကုန်"],
    hybridMode: "IN_PLATFORM",
    boostDays: null,
  },
  {
    shopId: shweShopId,
    categorySlug: "food",
    title: "မန္တလေး လက်ဖက်နှပ် + အကြော်စုံ Gift Set",
    slug: "mandalay-lahpet-gift-set",
    description:
      "• ရှမ်းပြည်နယ် လက်ဖက်ညွန့်စစ်စစ် နှပ်ထားသော ရှူးရှဲလက်ဖက်နှပ်\n• ပဲကြော်စုံ ကြွပ်ကြွပ်ရွရွ ၁ ထုပ် + လက်ဖက်နှပ် ၂ ဘူး\n• မွေးနေ့လက်ဆောင် / အိမ်ပြန်လက်ဆောင် အထူးသင့်တော်",
    priceMmk: 9500,
    stockStatus: "IN_STOCK",
    images: [
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80",
    ],
    tags: ["lahpet", "snacks", "gift", "လက်ဖက်", "မန္တလေး", "မုန့်"],
    hybridMode: "IN_PLATFORM",
    boostDays: null,
  },
  {
    shopId: gadgetShopId,
    categorySlug: "electronics",
    title: "AMOLED Fitness Smart Watch (Bluetooth Call + Waterproof)",
    slug: "amoled-fitness-smartwatch",
    description:
      "• 1.43\" AMOLED မျက်နှာပြင် ကြည်လင်ပြတ်သား\n• ဖုန်းခေါ်ဆိုမှု လက်ခံနိုင်၊ နှလုံးခုန်နှုန်းနှင့် အိပ်စက်မှုတိုင်းတာနိုင်\n• ဘက်ထရီ ၇ ရက်အထိ ခံပါသည်",
    priceMmk: 69000,
    stockStatus: "PREORDER",
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    ],
    tags: ["smartwatch", "watch", "fitness", "နာရီ", "gadget"],
    hybridMode: "HYBRID",
    boostDays: null,
  },
  {
    shopId: myaShopId,
    categorySlug: "home-living",
    title: "Insulated Stainless Steel Tumbler 900ml (ရေခဲ ၁၂ နာရီခံ)",
    slug: "insulated-tumbler-900ml",
    description:
      "• 304 Stainless Steel အပူ/အအေးထိန်း ဓာတ်ဘူး 900ml\n• ရေခဲထည့်ထားရင် ၁၂ နာရီအထိ အေးမြနေမည်\n• ပိုက်နှင့် လက်ကိုင်ပါဝင်ပြီး ရုံးသုံး/ကားပေါ်သုံး အရမ်းအဆင်ပြေ",
    priceMmk: 16500,
    stockStatus: "IN_STOCK",
    images: [
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
    ],
    tags: ["tumbler", "bottle", "home", "ရေဘူး", "အိမ်သုံးပစ္စည်း"],
    hybridMode: "HYBRID",
    boostDays: null,
  },
  {
    shopId: myaShopId,
    categorySlug: "fashion",
    title: "Canvas Low-Top Sneakers (White — Size 36 to 42)",
    slug: "canvas-low-top-sneakers-white",
    description:
      "• ပေါ့ပါးပြီး ခြေထောက်မနာတဲ့ နေ့စဉ်စီး Canvas Sneakers\n• ဘောင်းဘီ၊ စကတ် ဘာနဲ့မဆို လိုက်ဖက်\n• EU Size 36 မှ 42 အထိ ရရှိနိုင်ပါသည်",
    priceMmk: 29000,
    stockStatus: "IN_STOCK",
    images: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
    ],
    tags: ["sneakers", "shoes", "white shoes", "ဖိနပ်", "ဖက်ရှင်"],
    hybridMode: "HYBRID",
    boostDays: null,
  },
  {
    shopId: gadgetShopId,
    categorySlug: "home-living",
    title: "Rechargeable LED Desk Lamp (မီးပျက်ချိန် စာကြည့်မီးအိမ်)",
    slug: "rechargeable-led-desk-lamp",
    description:
      "• မျက်စိမထိခိုက်စေတဲ့ Eye-Care LED စာကြည့်မီးအိမ်\n• အလင်းအား ၃ ဆင့် ချိန်ညှိနိုင်၊ USB Type-C အားသွင်း\n• တစ်ခါအားသွင်းရင် ၈ နာရီအထိ ထွန်းနိုင်ပါသည်",
    priceMmk: 14000,
    stockStatus: "IN_STOCK",
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    ],
    tags: ["lamp", "led", "desk lamp", "မီးအိမ်", "အိမ်သုံးပစ္စည်း"],
    hybridMode: "HYBRID",
    boostDays: null,
  },
];

const productIdsBySlug = new Map<string, string>();

for (const p of demoProducts) {
  const categoryId = catBySlug.get(p.categorySlug) ?? null;
  const boostedUntil =
    p.boostDays !== null
      ? new Date(Date.now() + p.boostDays * 86400 * 1000)
      : null;

  const existing = await sql`
    select id from products where slug = ${p.slug} limit 1
  `;

  if (existing.length > 0) {
    const id = String(existing[0].id);
    await sql`
      update products
      set title = ${p.title},
          description = ${p.description},
          price_mmk = ${p.priceMmk},
          category_id = ${categoryId},
          stock_status = ${p.stockStatus},
          images = ${p.images},
          tags = ${p.tags},
          hybrid_mode = ${p.hybridMode},
          is_published = true,
          is_hidden = false,
          boosted_until = ${boostedUntil},
          updated_at = now()
      where id = ${id}
    `;
    productIdsBySlug.set(p.slug, id);
  } else {
    const [created] = await sql`
      insert into products (
        shop_id, category_id, title, slug, description, price_mmk,
        stock_status, images, tags, hybrid_mode, is_published, is_hidden, boosted_until
      )
      values (
        ${p.shopId}, ${categoryId}, ${p.title}, ${p.slug}, ${p.description}, ${p.priceMmk},
        ${p.stockStatus}, ${p.images}, ${p.tags}, ${p.hybridMode}, true, false, ${boostedUntil}
      )
      returning id
    `;
    productIdsBySlug.set(p.slug, String(created.id));
  }
}

// 5. Seed realistic Orders (idempotent by order_code)
const demoOrders = [
  {
    orderCode: "ORD-DEMO-1001",
    buyerId,
    shopId: myaShopId,
    productSlug: "korean-black-coat-free-size",
    productTitle: "ကိုရီးယားစတိုင် အနက်ရောင် ကုတ်အင်္ကျီ (Free Size)",
    unitPriceMmk: 25000,
    quantity: 1,
    customerName: "Su Su Win",
    customerPhone: "+959794400404",
    deliveryTownship: "Kamayut (ကမာရွတ်)",
    note: "ညနေ ၅ နာရီနောက်ပိုင်း ပို့ပေးပါ",
    status: "PENDING" as const,
  },
  {
    orderCode: "ORD-DEMO-1002",
    buyerId,
    shopId: gadgetShopId,
    productSlug: "anc-wireless-earbuds-pro",
    productTitle: "ANC Wireless Bluetooth Earbuds Pro (Warranty 6 Months)",
    unitPriceMmk: 48000,
    quantity: 1,
    customerName: "Su Su Win",
    customerPhone: "+959794400404",
    deliveryTownship: "Sanchaung (စမ်းချောင်း)",
    note: "အဖြူရောင် လိုချင်ပါတယ်",
    status: "CONFIRMED" as const,
  },
  {
    orderCode: "ORD-DEMO-1003",
    buyerId,
    shopId: shweShopId,
    productSlug: "mandalay-lahpet-gift-set",
    productTitle: "မန္တလေး လက်ဖက်နှပ် + အကြော်စုံ Gift Set",
    unitPriceMmk: 9500,
    quantity: 2,
    customerName: "Su Su Win",
    customerPhone: "+959794400404",
    deliveryTownship: "Bahan (ဗဟန်း)",
    note: "အစပ်လျှော့ပြီး ထည့်ပေးပါ",
    status: "DELIVERED" as const,
  },
];

for (const o of demoOrders) {
  const productId = productIdsBySlug.get(o.productSlug) ?? null;
  await sql`
    insert into orders (
      order_code, buyer_id, shop_id, product_id, product_title,
      unit_price_mmk, quantity, total_price_mmk,
      customer_name, customer_phone, delivery_township, note, status
    )
    values (
      ${o.orderCode}, ${o.buyerId}, ${o.shopId}, ${productId}, ${o.productTitle},
      ${o.unitPriceMmk}, ${o.quantity}, ${o.unitPriceMmk * o.quantity},
      ${o.customerName}, ${o.customerPhone}, ${o.deliveryTownship}, ${o.note}, ${o.status}
    )
    on conflict (order_code) do nothing
  `;
}

// 6. Seed sample Payment Slips (1 APPROVED + 1 PENDING for Admin Queue demo)
const existingSlips = await sql`
  select count(*)::int as c from payment_slips where transaction_last6 in ('881204', '994512')
`;
if ((existingSlips[0]?.c ?? 0) === 0) {
  const boostProductId = productIdsBySlug.get("vitamin-c-brightening-serum-30ml") ?? null;

  await sql`
    insert into payment_slips (
      shop_id, product_id, plan_type, amount_mmk, payment_method,
      transaction_last6, slip_image_url, status, reviewed_by, reviewed_at
    )
    values (
      ${myaShopId}, null, 'DIRECT_CONTACT_MONTHLY', 15000, 'KBZPAY',
      '881204',
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80',
      'APPROVED', ${adminId}, now()
    )
  `;

  await sql`
    insert into payment_slips (
      shop_id, product_id, plan_type, amount_mmk, payment_method,
      transaction_last6, slip_image_url, status
    )
    values (
      ${shweShopId}, ${boostProductId}, 'PRODUCT_BOOST_7D', 5000, 'WAVEPAY',
      '994512',
      'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=600&q=80',
      'PENDING'
    )
  `;
}

const [{ pCount }] = await sql`select count(*)::int as "pCount" from products where is_published = true and is_hidden = false`;
const [{ sCount }] = await sql`select count(*)::int as "sCount" from shops`;
const [{ oCount }] = await sql`select count(*)::int as "oCount" from orders`;
const [{ slipCount }] = await sql`select count(*)::int as "slipCount" from payment_slips`;

console.log("✓ Demo seed complete!");
console.log(`  Shops: ${sCount}, Public Products: ${pCount}, Orders: ${oCount}, Payment Slips: ${slipCount}`);
