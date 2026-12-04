export const MYANMAR_REGIONS = [
  {
    value: "Yangon",
    label: "ရန်ကုန်တိုင်း (Yangon)",
    townships: [
      "Hlaing (လှိုင်)",
      "Kamayut (ကမာရွတ်)",
      "Sanchaung (စမ်းချောင်း)",
      "Bahan (ဗဟန်း)",
      "Yankin (ရန်ကင်း)",
      "Tamwe (တာမွေ)",
      "Thingangyun (သင်္ဃန်းကျွန်း)",
      "South Okkalapa (တောင်ဥက္ကလာပ)",
      "North Okkalapa (မြောက်ဥက္ကလာပ)",
      "North Dagon (မြောက်ဒဂုံ)",
      "Insein (အင်းစိန်)",
      "Mayangone (မရမ်းကုန်း)",
      "Lanmadaw (လမ်းမတော်)",
      "Latha (လသာ)",
      "Kyauktada (ကျောက်တံတား)",
      "Ahlone (အလုံ)",
      "Thaketa (သာကေတ)",
    ],
  },
  {
    value: "Mandalay",
    label: "မန္တလေးတိုင်း (Mandalay)",
    townships: [
      "Chanayethazan (ချမ်းအေးသာဇံ)",
      "Mahaaungmyay (မဟာအောင်မြေ)",
      "Aungmyaythazan (အောင်မြေသာဇံ)",
      "Chanmyathazi (ချမ်းမြသာစည်)",
      "Pyigyidagun (ပြည်ကြီးတံခွန်)",
      "Amarapura (အမရပူရ)",
      "Pyin Oo Lwin (ပြင်ဦးလွင်)",
    ],
  },
  {
    value: "Naypyidaw",
    label: "နေပြည်တော် (Naypyidaw)",
    townships: [
      "Zabuthiri (ဇမ္ဗူသီရိ)",
      "Pyinmana (ပျဉ်းမနား)",
      "Dekkhinathiri (ဒက္ခိဏသီရိ)",
      "Ottarathiri (ဥတ္တရသီရိ)",
    ],
  },
  {
    value: "Bago",
    label: "ပဲခူးတိုင်း (Bago)",
    townships: ["Bago (ပဲခူး)", "Pyay (ပြည်)", "Taungoo (တောင်ငူ)"],
  },
  {
    value: "Shan",
    label: "ရှမ်းပြည်နယ် (Shan)",
    townships: [
      "Taunggyi (တောင်ကြီး)",
      "Lashio (လားရှိုး)",
      "Kalaw (ကလော)",
      "Muse (မူဆယ်)",
    ],
  },
  {
    value: "Ayeyarwady",
    label: "ဧရာဝတီတိုင်း (Ayeyarwady)",
    townships: ["Pathein (ပုသိမ်)", "Hinthada (ဟင်္သာတ)", "Maubin (မအူပင်)"],
  },
  {
    value: "Mon",
    label: "မွန်ပြည်နယ် (Mon)",
    townships: ["Mawlamyine (မော်လမြိုင်)", "Thaton (သထုံ)"],
  },
  {
    value: "Other",
    label: "အခြားတိုင်း/ပြည်နယ် (Other)",
    townships: [],
  },
] as const;

export type MyanmarRegionValue = (typeof MYANMAR_REGIONS)[number]["value"];
