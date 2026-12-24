/** Arabic digits. */
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

export const days = [
  { letter: "ب", date: "الخميس ١٢", title: "بدايات", about: "القصبة والحبر والحجر. من أين جاء الشكل، ولماذا بقي." },
  { letter: "ت", date: "الجمعة ١٣", title: "تصميم", about: "الكتب واللافتات وأغلفة الأسطوانات. الحرف حين يعمل في الشارع." },
  { letter: "ث", date: "السبت ١٤", title: "ثورة الشاشة", about: "خطوط متغيّرة ومحررات ومتصفحات، وكل ما ينكسر حين تكتب من اليمين." },
];

/** `letter` stands in for a photo. */
export const people = [
  { name: "ليلى الحموي", letter: "ل", about: "خطاطة. تكتب بالقصبة صباحًا وتصلح الأقلام مساءً." },
  { name: "يوسف العمراني", letter: "ع", about: "يجمع النقوش القديمة ويصوّرها قبل أن تختفي." },
  { name: "نادين سالم", letter: "ن", about: "تعلّم الخط لمن يقولون إن خطهم سيئ." },
  { name: "إدريس بنكيران", letter: "ك", about: "مصمم خطوط مغربية تعمل على الهاتف أيضًا." },
  { name: "هالة منصور", letter: "هـ", about: "مخرجة كتب. أعادت تصميم أكثر من مئة منها." },
  { name: "طارق الزين", letter: "ط", about: "يمشي في الأسواق ومعه كاميرا وسلّم." },
  { name: "مريم قاسم", letter: "م", about: "تصمم الشعارات، وترفض نصف ما يُطلب منها." },
  { name: "سامر جبران", letter: "ج", about: "مبرمج يصلح ما تفعله المتصفحات بالعربية." },
];

export const halls = { big: "القاعة الكبيرة", looms: "ورشة الأنوال" };
/** Times are 24-hour. `who` is a place in `people`. Without a hall it's a break. */
export type Talk = { from: string; to: string; title: string; hall?: keyof typeof halls; who?: number };

/** A list for each of the `days`. */
export const talks: Talk[][] = [
  [
    { from: "09:30", to: "10:30", hall: "big", title: "كيف قاس ابن مقلة الحرف بالنقطة", who: 0 },
    { from: "11:00", to: "12:00", hall: "big", title: "ما قالته شواهد القبور عن الكوفي", who: 1 },
    { from: "11:00", to: "12:30", hall: "looms", title: "ورشة: ابرِ قصبتك واكتب بها سطرًا", who: 2 },
    { from: "12:30", to: "14:00", title: "الغداء، على الطاولة الطويلة" },
    { from: "14:00", to: "15:00", hall: "big", title: "الخط المغربي ليس استثناءً", who: 3 },
    { from: "14:30", to: "16:00", hall: "looms", title: "ورشة: الحبر من الصمغ والسخام", who: 0 },
  ],
  [
    { from: "09:30", to: "10:30", hall: "big", title: "البياض بين الكلمات أصعب من الكلمات", who: 4 },
    { from: "11:00", to: "12:00", hall: "big", title: "لافتات الأسواق، أرشيف من ألفي صورة", who: 5 },
    { from: "11:00", to: "12:30", hall: "looms", title: "ورشة: صمّم شعارًا بلا كشيدة", who: 6 },
    { from: "12:30", to: "14:00", title: "الغداء، ومعه معرض الأغلفة" },
    { from: "14:00", to: "15:00", hall: "big", title: "كتاب الطفل: متى نضع التشكيل ومتى نرفعه", who: 1 },
    { from: "15:00", to: "16:00", hall: "big", title: "نقد مفتوح: أحضر ملصقك واحتمل", who: 4 },
  ],
  [
    { from: "09:30", to: "10:30", hall: "big", title: "الخط المتغيّر حين تتصل حروفه", who: 6 },
    { from: "11:00", to: "12:00", hall: "big", title: "لماذا تنقلب الأقواس، والفاصلة معها", who: 7 },
    { from: "11:00", to: "12:30", hall: "looms", title: "ورشة: أول خط لك في نصف يوم", who: 3 },
    { from: "12:30", to: "14:00", title: "الغداء الأخير، فاكتب الأرقام" },
    { from: "14:00", to: "15:00", hall: "big", title: "خط يقرؤه الجميع: التباين والحجم وضعف النظر", who: 5 },
    { from: "15:30", to: "16:30", hall: "big", title: "الختام: حرف نرسمه كلنا معًا", who: 7 },
  ],
];

export const tickets = [
  { id: "one", name: "يوم واحد", about: "محاضرات اليوم وورشة وغداء", price: 120 },
  { id: "all", name: "الأيام الثلاثة", about: "كل شيء، وأول من يختار الورش", price: 280 },
  { id: "student", name: "طالب، ثلاثة أيام", about: "أحضر بطاقتك الجامعية", price: 90 },
];
