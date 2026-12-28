import type { Lang } from "@/i18n/config";

export const CATEGORIES = [
  { slug: "landing-page", name: "Landing page", ar: "صفحة هبوط" },
  { slug: "dashboard", name: "Dashboard", ar: "لوحة تحكم" },
  { slug: "ecommerce", name: "E-commerce", ar: "تجارة إلكترونية" },
  { slug: "portfolio", name: "Portfolio", ar: "معرض أعمال" },
  { slug: "agency", name: "Agency", ar: "وكالة" },
  { slug: "marketplace", name: "Marketplace", ar: "سوق إلكتروني" },
  { slug: "blog", name: "Blog", ar: "مدونة" },
  { slug: "docs", name: "Docs", ar: "توثيق" },
  { slug: "pricing", name: "Pricing", ar: "الأسعار" },
  { slug: "checkout", name: "Checkout", ar: "إتمام الشراء" },
  { slug: "auth", name: "Login", ar: "تسجيل الدخول" },
  { slug: "onboarding", name: "Onboarding", ar: "الترحيب والإعداد" },
  { slug: "feed", name: "Feed", ar: "موجز" },
  { slug: "wireframes", name: "Wireframes", ar: "إطارات تخطيطية" },
] as const;

export const INDUSTRIES = [
  { slug: "fintech", name: "Fintech", ar: "التقنية المالية" },
  { slug: "saas", name: "SaaS", ar: "البرمجيات كخدمة" },
  { slug: "ai", name: "AI", ar: "الذكاء الاصطناعي" },
  { slug: "healthcare", name: "Healthcare", ar: "الرعاية الصحية" },
  { slug: "ecommerce", name: "E-commerce", ar: "التجارة الإلكترونية" },
  { slug: "education", name: "Education", ar: "التعليم" },
  { slug: "real-estate", name: "Real estate", ar: "العقارات" },
  { slug: "travel", name: "Travel", ar: "السفر" },
  { slug: "fashion", name: "Fashion", ar: "الأزياء" },
  { slug: "food", name: "Food", ar: "الطعام" },
  { slug: "productivity", name: "Productivity", ar: "الإنتاجية" },
  { slug: "crypto", name: "Crypto", ar: "العملات الرقمية" },
] as const;

export const STYLES = [
  { slug: "minimal", name: "Minimal", ar: "بسيط" },
  { slug: "dark", name: "Dark", ar: "داكن" },
  { slug: "light", name: "Light", ar: "فاتح" },
  { slug: "editorial", name: "Editorial", ar: "تحريري" },
  { slug: "brutalist", name: "Brutalist", ar: "بروتالي" },
  { slug: "luxury", name: "Luxury", ar: "فاخر" },
  { slug: "corporate", name: "Corporate", ar: "مؤسسي" },
  { slug: "playful", name: "Playful", ar: "مرح" },
  { slug: "futuristic", name: "Futuristic", ar: "مستقبلي" },
  { slug: "glassmorphism", name: "Glassmorphism", ar: "زجاجي" },
  { slug: "retro", name: "Retro", ar: "كلاسيكي" },
] as const;

/** Visual ideas that several designs share, whatever they're for. Each says what makes it work. */
export const LOOKS = [
  {
    slug: "isometric", name: "Isometric worlds", ar: "عوالم مجسّمة",
    about: "A small world modelled in 3D and cut open, with the numbers pinned to the things they belong to. You press the room, not a row in a table.",
    aboutAr: "عالم صغير مجسّم ومفتوح من جوانبه، وكل رقم معلّق بالشيء الذي يخصّه. تضغط على الغرفة نفسها، لا على صف في جدول.",
  },
  {
    slug: "giant-type", name: "Giant type", ar: "حروف عملاقة",
    about: "One word set as wide as the screen, plenty of empty page around it, and everything else kept small so nothing competes.",
    aboutAr: "كلمة واحدة بعرض الشاشة وفراغ واسع حولها، وكل ما عداها صغير حتى لا ينافسها شيء.",
  },
  {
    slug: "cut-out", name: "Cut-out cards", ar: "بطاقات مقصوصة",
    about: "Cards with a bite taken out of a corner, and a button or a picture sitting in the gap. The cut joins the action to what it acts on.",
    aboutAr: "بطاقات قُصّ من أطرافها جزء ليستقر فيه زر أو صورة، فيتصل الإجراء بما يخصّه.",
  },
  {
    slug: "stacked", name: "Stacked colour cards", ar: "بطاقات ملونة متراكبة",
    about: "Big blocks of flat colour that overlap like a deck. Each one shows just enough to be picked, then opens to the whole screen.",
    aboutAr: "مساحات كبيرة من اللون تتراكب كأوراق اللعب. تُظهر كل بطاقة ما يكفي لاختيارها، ثم تنفتح على الشاشة كلها.",
  },
  {
    slug: "space-grain", name: "Grainy space", ar: "فضاء بملمس محبّب",
    about: "A planet lit from one side, film grain over deep black, and quiet type along the edges, like a poster for a mission.",
    aboutAr: "كوكب مضاء من جهة واحدة، وحبيبات تصوير فوق سواد عميق، وكتابة هادئة على الأطراف، كأنه ملصق رحلة فضائية.",
  },
  {
    slug: "neo-brutalist", name: "Neo-brutalist", ar: "بروتالية جديدة",
    about: "Thick black outlines, hard shadows with no blur and flat, loud colour. Every part looks like something you can press.",
    aboutAr: "حدود سوداء سميكة وظلال حادة بلا تمويه وألوان صريحة، فيبدو كل جزء قابلًا للضغط.",
  },
  {
    slug: "cinematic", name: "Cinematic", ar: "سينمائي",
    about: "A full-screen scene with weather and light in it, letterbox framing, and small type that behaves like film credits.",
    aboutAr: "مشهد يملأ الشاشة بضوئه وطقسه، وإطار عريض كشاشة السينما، وكتابة صغيرة كأسماء نهاية الفيلم.",
  },
  {
    slug: "torn-paper", name: "Torn paper collage", ar: "قصاصات ورق ممزق",
    about: "Pictures and letters ripped from other pages and taped back together. White torn edges, real shadows, and nothing quite straight.",
    aboutAr: "صور وحروف ممزقة من صفحات أخرى أُعيد لصقها معًا. حواف بيضاء وظلال حقيقية، ولا شيء مستقيم تمامًا.",
  },
  {
    slug: "punk-zine", name: "Punk zine", ar: "مجلات البانك",
    about: "Loud pink and yellow, photocopier dots, tape and spray paint. It looks like it was made tonight on a kitchen floor.",
    aboutAr: "وردي وأصفر صارخان ونقاط آلة النسخ وشريط لاصق وبخاخ. كأنها صُنعت الليلة على أرضية المطبخ.",
  },
  {
    slug: "constructivist", name: "Constructivist", ar: "بنائي",
    about: "Red, black and paper. Wedges, circles and slanted type all pushing the same way, like a poster with something to demand.",
    aboutAr: "أحمر وأسود ولون الورق. مثلثات ودوائر وحروف مائلة تدفع كلها في اتجاه واحد، كملصق له مطلب.",
  },
  {
    slug: "heatmap", name: "Heat camera", ar: "كاميرا حرارية",
    about: "Pictures drawn in temperature, from deep violet to white hot. The colour is the data, or it is where your hand just was.",
    aboutAr: "صور مرسومة بالحرارة، من البنفسجي العميق إلى الأبيض الساخن. اللون هنا هو المعلومة، أو هو أثر يدك.",
  },
  {
    slug: "bubble-letters", name: "Bubble letters", ar: "حروف منفوخة",
    about: "Type blown up like a balloon, with soft light and soap-film colours on it. Friendly, shiny and a little silly.",
    aboutAr: "حروف منفوخة كالبالون عليها ضوء ناعم وألوان فقاعات الصابون. ودودة ولامعة وفيها شيء من المرح.",
  },
  {
    slug: "liquid-chrome", name: "Liquid chrome", ar: "كروم سائل",
    about: "Metal that moves like water: mirrored blobs, spikes and buttons, usually on black, with one acid colour beside them.",
    aboutAr: "معدن يتحرك كالماء: كتل ونتوءات وأزرار كالمرايا، غالبًا فوق الأسود ومعها لون حادّ واحد.",
  },
  {
    slug: "one-colour-stage", name: "One-colour stage", ar: "مسرح بلون واحد",
    about: "A single object standing in a room where the walls, the floor and the light are all one colour. There is nowhere else to look.",
    aboutAr: "شيء واحد يقف في غرفة جدرانها وأرضها وضوؤها بلون واحد، فلا يذهب النظر إلى غيره.",
  },
  {
    slug: "breaking-the-frame", name: "Breaking the frame", ar: "خارج الإطار",
    about: "A picture sits in a neat frame and part of it refuses to stay: a neck, a branch or a wave comes out over the edge.",
    aboutAr: "صورة داخل إطار مرتب، وجزء منها يرفض البقاء فيه: عنق أو غصن أو موجة تتخطى الحافة.",
  },
  {
    slug: "aura-bento", name: "Aura bento", ar: "بنتو الهالة",
    about: "Pitch-black OLED grounds, glowing dot-matrix numerals, and rounded cards filled with soft radial colour blooms.",
    aboutAr: "خلفيات سوداء داكنة وأرقام نقطية مضيئة وبطاقات مستديرة تملؤها هالات لونية ناعمة.",
  },
] as const;

/** What a design is for in someone's day. Anything from a page to a phone app can be filed under one. */
export const LIFESTYLE = [
  {
    slug: "home", name: "Home & garden", ar: "المنزل والحديقة",
    about: "Rooms, plants and the things that run a house: planners, smart homes, garden shops.",
    aboutAr: "الغرف والنباتات وكل ما يدير المنزل: مخططات الأثاث والمنازل الذكية ومتاجر الحدائق.",
  },
  {
    slug: "food", name: "Food & cooking", ar: "الطعام والطبخ",
    about: "Recipes, cafés, restaurants and groceries, from the kitchen counter to the table.",
    aboutAr: "وصفات ومقاهٍ ومطاعم وبقالة، من المطبخ إلى المائدة.",
  },
  {
    slug: "self-care", name: "Beauty & self-care", ar: "الجمال والعناية بالنفس",
    about: "Skincare, scent, sleep and quiet: products that look after someone.",
    aboutAr: "العناية بالبشرة والعطور والنوم والهدوء: منتجات تعتني بمن يستخدمها.",
  },
  {
    slug: "sport", name: "Sport & outdoors", ar: "الرياضة والهواء الطلق",
    about: "Training, water, walls and trails, with the numbers people check halfway through.",
    aboutAr: "تمارين وبحر وتسلق ومسارات، مع الأرقام التي يراجعها الناس في منتصف الطريق.",
  },
  {
    slug: "travel", name: "Travel & weekends", ar: "السفر والعطلات",
    about: "Trips from a weekend to a long journey: guides, stays, tickets and maps.",
    aboutAr: "رحلات من عطلة قصيرة إلى سفر طويل: أدلة وإقامات وتذاكر وخرائط.",
  },
  {
    slug: "style", name: "Fashion & style", ar: "الأزياء والأناقة",
    about: "Clothes to look at, choose and wear: lookbooks, shops and wardrobes.",
    aboutAr: "ملابس تُشاهد وتُختار وتُلبس: كتب مواسم ومتاجر وخزائن ملابس.",
  },
  {
    slug: "family", name: "Family & pets", ar: "العائلة والحيوانات الأليفة",
    about: "The people and animals at home: weeks to plan, children to teach, days to celebrate.",
    aboutAr: "أهل البيت وحيواناته: أسابيع تُخطَّط وأطفال يتعلمون وأيام يُحتفل بها.",
  },
  {
    slug: "hobbies", name: "Hobbies & culture", ar: "الهوايات والثقافة",
    about: "Records, books, stars, festivals and wool: what people do because they love it.",
    aboutAr: "أسطوانات وكتب ونجوم ومهرجانات وصوف: ما يفعله الناس لأنهم يحبونه.",
  },
] as const;

export const TECHNOLOGIES = [
  { slug: "react", name: "React" },
  { slug: "nextjs", name: "Next.js" },
  { slug: "tailwind", name: "Tailwind" },
  { slug: "vue", name: "Vue" },
  { slug: "svelte", name: "Svelte" },
  { slug: "webflow", name: "Webflow" },
  { slug: "framer", name: "Framer" },
  { slug: "shopify", name: "Shopify" },
  { slug: "swiftui", name: "SwiftUI" },
  { slug: "flutter", name: "Flutter" },
  { slug: "html", name: "HTML & CSS" },
] as const;

export const COMPONENT_TYPES = [
  { slug: "navbar", name: "Navbar", ar: "شريط التنقل", group: "Navigation" },
  { slug: "sidebar", name: "Sidebar", ar: "الشريط الجانبي", group: "Navigation" },
  { slug: "tabs", name: "Tabs", ar: "علامات التبويب", group: "Navigation" },
  { slug: "breadcrumb", name: "Breadcrumb", ar: "مسار التنقل", group: "Navigation" },
  { slug: "cards", name: "Cards", ar: "البطاقات", group: "Content" },
  { slug: "table", name: "Table", ar: "الجداول", group: "Content" },
  { slug: "stats", name: "Stats", ar: "الإحصاءات", group: "Content" },
  { slug: "charts", name: "Charts", ar: "الرسوم البيانية", group: "Content" },
  { slug: "list", name: "List", ar: "القوائم", group: "Content" },
  { slug: "hero", name: "Hero", ar: "القسم الافتتاحي", group: "Marketing" },
  { slug: "pricing", name: "Pricing", ar: "الأسعار", group: "Marketing" },
  { slug: "testimonials", name: "Testimonials", ar: "آراء العملاء", group: "Marketing" },
  { slug: "logo-cloud", name: "Logo cloud", ar: "شعارات العملاء", group: "Marketing" },
  { slug: "cta", name: "CTA", ar: "دعوة لاتخاذ إجراء", group: "Marketing" },
  { slug: "faq", name: "FAQ", ar: "الأسئلة الشائعة", group: "Marketing" },
  { slug: "footer", name: "Footer", ar: "التذييل", group: "Marketing" },
  { slug: "features", name: "Features", ar: "المزايا", group: "Marketing" },
  { slug: "steps", name: "How it works", ar: "كيف تعمل الخدمة", group: "Marketing" },
  { slug: "team", name: "Team", ar: "الفريق", group: "Marketing" },
  { slug: "gallery", name: "Gallery", ar: "معرض الصور", group: "Marketing" },
  { slug: "timeline", name: "Timeline", ar: "الخط الزمني", group: "Marketing" },
  { slug: "contact", name: "Contact", ar: "التواصل", group: "Marketing" },
  { slug: "newsletter", name: "Newsletter", ar: "النشرة البريدية", group: "Marketing" },
  { slug: "banner", name: "Announcement bar", ar: "شريط الإعلانات", group: "Marketing" },
  { slug: "login", name: "Login", ar: "تسجيل الدخول", group: "Forms" },
  { slug: "signup", name: "Signup", ar: "إنشاء حساب", group: "Forms" },
  { slug: "checkout", name: "Checkout", ar: "إتمام الشراء", group: "Forms" },
  { slug: "search", name: "Search", ar: "البحث", group: "Forms" },
  { slug: "filters", name: "Filters", ar: "عوامل التصفية", group: "Forms" },
  { slug: "inputs", name: "Inputs", ar: "حقول الإدخال", group: "Forms" },
  { slug: "modal", name: "Modal", ar: "النوافذ المنبثقة", group: "Interaction" },
  { slug: "dropdown", name: "Dropdown", ar: "القوائم المنسدلة", group: "Interaction" },
  { slug: "notification", name: "Notification", ar: "الإشعارات", group: "Interaction" },
  { slug: "accordion", name: "Accordion", ar: "الأقسام القابلة للطي", group: "Interaction" },
  { slug: "empty-state", name: "Empty state", ar: "الحالة الفارغة", group: "Interaction" },
  { slug: "button", name: "Button", ar: "الأزرار", group: "Interaction" },
  { slug: "loader", name: "Loader", ar: "مؤشرات التحميل", group: "Motion" },
  { slug: "animation", name: "Animation", ar: "الحركة", group: "Motion" },
  { slug: "background", name: "Background", ar: "الخلفيات التوليدية", group: "Motion" },
] as const;

/** The parts a website's page is built from, in the order they usually come: the Sections page's tiles */
export const SECTIONS = ([
  "banner", "hero", "logo-cloud", "features", "steps", "gallery", "stats", "testimonials",
  "team", "timeline", "pricing", "faq", "cta", "newsletter", "contact", "footer",
] as const).map((slug) => COMPONENT_TYPES.find((c) => c.slug === slug)!);

export const PLATFORMS = [
  { slug: "web", name: "Web", ar: "الويب" },
  { slug: "ios", name: "iOS" },
  { slug: "android", name: "Android" },
  { slug: "ipad", name: "iPad" },
  { slug: "watchos", name: "watchOS" },
  { slug: "macos", name: "macOS" },
] as const;

export const SORTS = [
  { slug: "featured", name: "Featured", ar: "مختارات" },
  { slug: "new", name: "Newest", ar: "الأحدث" },
] as const;

export type Term = { slug: string; name: string; ar?: string };

/** A term's display name in `lang` — technology and platform names that have no Arabic form keep their own */
export const name = (list: readonly Term[], slug?: string, lang: Lang = "en") => {
  const t = list.find((t) => t.slug === slug);
  return (lang === "ar" ? t?.ar : undefined) ?? t?.name ?? slug ?? "";
};

/** The same list with names in `lang`, for passing to a client component */
export const localTerms = (list: readonly Term[], lang: Lang) => list.map((t) => ({ slug: t.slug, name: (lang === "ar" && t.ar) || t.name }));
