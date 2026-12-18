// SAMPLE DATA. Later the admin adds the real packages in the back end.
export const packages = [
  {
    id: "g1",
    slug: "morning-ritual",
    price: 120,
    image: null,
    name: { en: "Morning Ritual Box", ar: "صندوق طقوس الصباح" },
    description: {
      en: "Fresh roasted beans, a ceramic mug and a handwritten card.",
      ar: "حبوب محمّصة طازجة وكوب سيراميك وبطاقة مكتوبة بخط اليد.",
    },
    items: [
      { en: "Fresh roasted beans 250g", ar: "حبوب محمّصة طازجة 250 غ" },
      { en: "Ceramic mug", ar: "كوب سيراميك" },
      { en: "Handwritten card", ar: "بطاقة مكتوبة بخط اليد" },
    ],
  },
  {
    id: "g2",
    slug: "coffee-lovers-set",
    price: 220,
    image: null,
    name: { en: "Coffee Lover's Set", ar: "طقم عاشق القهوة" },
    description: {
      en: "Two single-origin beans, a pour-over dripper and filters.",
      ar: "نوعان من الحبوب أحادية المصدر مع قطّارة وفلاتر.",
    },
    items: [
      { en: "Two single-origin beans, 250g each", ar: "نوعان من الحبوب أحادية المصدر، 250 غ لكل منهما" },
      { en: "Pour-over dripper", ar: "قطّارة قهوة" },
      { en: "Paper filters", ar: "فلاتر ورقية" },
    ],
  },
  {
    id: "g3",
    slug: "office-treat",
    price: 180,
    image: null,
    name: { en: "Office Treat Pack", ar: "علبة المكتب" },
    description: {
      en: "Three freshly roasted bags and a tasting guide to share.",
      ar: "ثلاث أكياس محمّصة طازجة مع دليل تذوق للمشاركة.",
    },
    items: [
      { en: "Three roasted bags, 250g each", ar: "ثلاث أكياس محمّصة، 250 غ لكل منها" },
      { en: "Tasting guide", ar: "دليل تذوق" },
      { en: "Gift box", ar: "علبة هدايا" },
    ],
  },
];