/* AI Pulse - client app. Vanilla JS, no dependencies. */
(function () {
  "use strict";
  var DATA = JSON.parse(document.getElementById("site-data").textContent);
  var CATS = ["general", "models", "business", "policy", "research", "tools"];
  var state = { lang: "ar", view: "news", filter: "all", shown: 12, live: {}, status: {} };

  var I18N = {
    ar: { dir: "rtl", locale: "ar", brandTag: "أخبار الذكاء الاصطناعي أولًا بأول",
      navNews: "أخبار AI", navCourses: "كورسات ودورات", navTools: "أدوات ومزودون",
      heroKicker: "ذكاء اصطناعي · لحظة بلحظة", heroTitle: "أخبار الذكاء الاصطناعي، أولًا بأول",
      heroDek: "عناوين مختارة من أبرز المصادر العالمية والعربية، تتحدّث تلقائيًا كل بضع دقائق.",
      ctaLatest: "آخر الأخبار", ctaCourses: "ابدأ التعلّم", liveTitle: "مباشر الآن",
      liveNote: "بث وروابط حيّة موثّقة", feedTitle: "أحدث الأخبار", visitLive: "فتح",
      breaking: "عاجل", loading: "جارٍ تحميل الأخبار…", updated: "آخر تحديث", baked: "نسخة محفوظة",
      offline: "تعذّر الوصول للمصادر الحيّة الآن، تُعرض آخر نسخة محفوظة", refresh: "تحديث", refreshNow: "تحديث الآن",
      next: "التحديث القادم بعد", now: "الآن", latest: "أحدث أخبار الذكاء الاصطناعي",
      featured: "الخبر الأبرز", readMore: "اقرأ التفاصيل", loadMore: "المزيد من الأخبار",
      items: "خبر", all: "الكل", general: "أخبار", models: "نماذج وتقنية", business: "شركات واستثمار",
      policy: "سياسة وتنظيم", research: "أبحاث", tools: "أدوات ومنتجات",
      coursesTitle: "كورسات ودورات الذكاء الاصطناعي",
      coursesIntro: "مسارات مختارة للتعلّم، من أول دورة للمبتدئين إلى بناء وكلاء ذكاء اصطناعي. الروابط تفتح صفحة الدورة عند الجهة المقدّمة.",
      beginner: "مبتدئ", intermediate: "متوسط", advanced: "متقدم", free: "مجاني", paid: "مدفوع",
      provider: "الجهة", duration: "المدة", openCourse: "صفحة الدورة",
      toolsTitle: "أدوات ومزوّدو الذكاء الاصطناعي",
      toolsIntro: "دليل سريع لأهم الأدوات والمنصات التي تُبنى عليها تطبيقات الذكاء الاصطناعي اليوم، مع لينك مباشر لكل واحدة.",
      chat: "محادثة ونماذج لغوية", image: "صور", video: "فيديو", audio: "صوت", code: "برمجة",
      infra: "منصات وبنية تحتية", search: "بحث", visit: "زيارة الموقع",
      platformsTitle: "المنصات الكبرى", platformsIntro: "روابط مباشرة لصفحات الشركات والمنصات الرائدة في الذكاء الاصطناعي.",
      about: "نبض الذكاء موقع أخبار متخصص في الذكاء الاصطناعي يجمع العناوين من مصادر عربية وعالمية ويحدّثها تلقائيًا.",
      sources: "المصادر", rights: "العناوين والصور والروابط ملك لأصحابها، ونُشر هنا لأغراض التعريف بالمصادر فقط.",
      built: "بُنيت هذه النسخة", noResults: "لا توجد أخبار في هذا التصنيف الآن." },
    en: { dir: "ltr", locale: "en", brandTag: "AI news, as it happens",
      navNews: "AI News", navCourses: "Courses", navTools: "Tools & Providers",
      heroKicker: "Artificial intelligence · live", heroTitle: "AI news, the moment it breaks",
      heroDek: "Selected headlines from leading global and regional sources, refreshed automatically every few minutes.",
      ctaLatest: "Latest stories", ctaCourses: "Start learning", liveTitle: "Live now",
      liveNote: "Verified live streams and coverage", feedTitle: "Latest stories", visitLive: "Open",
      breaking: "LIVE", loading: "Loading the latest stories…", updated: "Last updated", baked: "Saved copy",
      offline: "Live sources are unreachable right now, showing the last saved copy", refresh: "Refresh", refreshNow: "Refresh now",
      next: "Next update in", now: "now", latest: "Latest AI stories", featured: "Top story",
      readMore: "Read more", loadMore: "More stories", items: "stories", all: "All",
      general: "News", models: "Models & tech", business: "Business", policy: "Policy", research: "Research", tools: "Products",
      coursesTitle: "AI courses and training",
      coursesIntro: "Selected learning paths, from a first beginner course to building your own AI agents. Every link opens the course page at the provider.",
      beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced", free: "Free", paid: "Paid",
      provider: "Provider", duration: "Length", openCourse: "Course page",
      toolsTitle: "AI tools and providers",
      toolsIntro: "A quick directory of the tools and platforms people build with today, each with a direct link.",
      chat: "Chat & language models", image: "Images", video: "Video", audio: "Audio", code: "Code",
      infra: "Platforms & infrastructure", search: "Search", visit: "Open site",
      platformsTitle: "Major platforms", platformsIntro: "Direct links to the companies and labs leading AI today.",
      about: "AI Pulse is a news site focused on artificial intelligence, collecting headlines from Arabic and global sources and refreshing them automatically.",
      sources: "Sources", rights: "Headlines, images and links belong to their publishers and appear here for attribution only.",
      built: "This build", noResults: "No stories in this category right now." },
    ru: { dir: "ltr", locale: "ru", brandTag: "Новости ИИ — в реальном времени",
      navNews: "Новости ИИ", navCourses: "Курсы", navTools: "Инструменты",
      heroKicker: "Искусственный интеллект · онлайн", heroTitle: "Новости ИИ — в момент события",
      heroDek: "Отобранные заголовки ведущих мировых и региональных источников, обновляются автоматически каждые несколько минут.",
      ctaLatest: "Последние новости", ctaCourses: "Начать обучение", liveTitle: "Сейчас в эфире",
      liveNote: "Проверенные трансляции и прямые эфиры", feedTitle: "Последние новости", visitLive: "Открыть",
      breaking: "СРОЧНО", loading: "Загружаем свежие новости…", updated: "Обновлено", baked: "Сохранённая копия",
      offline: "Источники сейчас недоступны, показываем последнюю сохранённую копию", refresh: "Обновить", refreshNow: "Обновить сейчас",
      next: "Следующее обновление через", now: "сейчас", latest: "Последние новости ИИ", featured: "Главная новость",
      readMore: "Читать далее", loadMore: "Ещё новости", items: "новостей", all: "Все",
      general: "Новости", models: "Модели и технологии", business: "Бизнес", policy: "Регулирование", research: "Исследования", tools: "Продукты",
      coursesTitle: "Курсы по искусственному интеллекту",
      coursesIntro: "Отобранные учебные программы: от первого курса для новичков до создания собственных ИИ-агентов. Ссылки ведут на страницу курса у провайдера.",
      beginner: "Начальный", intermediate: "Средний", advanced: "Продвинутый", free: "Бесплатно", paid: "Платно",
      provider: "Провайдер", duration: "Длительность", openCourse: "Страница курса",
      toolsTitle: "Инструменты и провайдеры ИИ",
      toolsIntro: "Краткий каталог инструментов и платформ, на которых сегодня строят ИИ-продукты, с прямыми ссылками.",
      chat: "Чат и языковые модели", image: "Изображения", video: "Видео", audio: "Аудио", code: "Код",
      infra: "Платформы и инфраструктура", search: "Поиск", visit: "Открыть сайт",
      platformsTitle: "Ключевые платформы", platformsIntro: "Прямые ссылки на компании и лаборатории, ведущие ИИ сегодня.",
      about: "AI Pulse — новостной сайт об искусственном интеллекте: собирает заголовки из арабских и мировых источников и обновляет их автоматически.",
      sources: "Источники", rights: "Заголовки, изображения и ссылки принадлежат их издателям и приводятся только для указания источника.",
      built: "Сборка", noResults: "В этой категории сейчас нет новостей." },
    fr: { dir: "ltr", locale: "fr", brandTag: "L'actualité de l'IA en continu",
      navNews: "Actualités IA", navCourses: "Cours", navTools: "Outils & acteurs",
      heroKicker: "Intelligence artificielle · en direct", heroTitle: "L'actualité de l'IA, au moment où elle tombe",
      heroDek: "Une sélection de titres des meilleures sources mondiales et régionales, actualisée automatiquement.",
      ctaLatest: "Dernières actualités", ctaCourses: "Commencer", liveTitle: "En direct",
      liveNote: "Diffusions et couvertures vérifiées", feedTitle: "Dernières actualités", visitLive: "Ouvrir",
      breaking: "LIVE", loading: "Chargement des dernières nouvelles…", updated: "Mis à jour", baked: "Copie enregistrée",
      offline: "Sources en direct injoignables, affichage de la dernière copie enregistrée", refresh: "Actualiser", refreshNow: "Actualiser maintenant",
      next: "Prochaine mise à jour dans", now: "maintenant", latest: "Dernières actualités IA", featured: "À la une",
      readMore: "Lire la suite", loadMore: "Plus d'actualités", items: "articles", all: "Tout",
      general: "Actualités", models: "Modèles et tech", business: "Économie", policy: "Réglementation", research: "Recherche", tools: "Produits",
      coursesTitle: "Cours et formations en IA",
      coursesIntro: "Des parcours sélectionnés, du premier cours pour débutants à la création d'agents IA. Chaque lien ouvre la page du cours chez l'organisme.",
      beginner: "Débutant", intermediate: "Intermédiaire", advanced: "Avancé", free: "Gratuit", paid: "Payant",
      provider: "Organisme", duration: "Durée", openCourse: "Page du cours",
      toolsTitle: "Outils et fournisseurs d'IA",
      toolsIntro: "Un annuaire rapide des outils et plateformes utilisés aujourd'hui, avec un lien direct pour chacun.",
      chat: "Chat et modèles de langage", image: "Images", video: "Vidéo", audio: "Audio", code: "Code",
      infra: "Plateformes et infrastructure", search: "Recherche", visit: "Ouvrir le site",
      platformsTitle: "Grandes plateformes", platformsIntro: "Liens directs vers les entreprises et laboratoires qui font l'IA aujourd'hui.",
      about: "AI Pulse est un site d'actualité consacré à l'intelligence artificielle : il rassemble des titres de sources arabes et internationales et les actualise automatiquement.",
      sources: "Sources", rights: "Les titres, images et liens appartiennent à leurs éditeurs et sont publiés ici à titre de référence uniquement.",
      built: "Version du", noResults: "Aucune actualité dans cette catégorie pour l'instant." }
  };

  var FEEDS = {
    ar: [{ u: "https://news.google.com/rss/search?q=%D8%A7%D9%84%D8%B0%D9%83%D8%A7%D8%A1+%D8%A7%D9%84%D8%A7%D8%B5%D8%B7%D9%86%D8%A7%D8%B9%D9%8A&hl=ar&gl=EG&ceid=EG:ar", s: "Google News", gn: 1, ai: 1 },
         { u: "https://www.aitnews.com/feed", s: "البوابة التقنية" },
         { u: "https://arabhardware.net/feed", s: "عرب هاردوير" },
         { u: "https://arabic.rt.com/rss/", s: "RT عربي" },
         { u: "https://www.tech-wd.com/wd/feed", s: "عالم التقنية" },
         { u: "https://feeds.bbci.co.uk/arabic/rss.xml", s: "BBC عربي" },
         { u: "https://rss.dw.com/rdf/rss-ar-all", s: "DW عربية" },
         { u: "https://www.france24.com/ar/rss", s: "فرانس 24" }],
    en: [{ u: "https://arstechnica.com/ai/feed/", s: "Ars Technica", ai: 1 },
         { u: "https://www.wired.com/feed/tag/ai/latest/rss", s: "WIRED", ai: 1 },
         { u: "https://techcrunch.com/category/artificial-intelligence/feed/", s: "TechCrunch", ai: 1 },
         { u: "https://the-decoder.com/feed/", s: "The Decoder", ai: 1 },
         { u: "https://www.technologyreview.com/topic/artificial-intelligence/feed", s: "MIT Technology Review", ai: 1 },
         { u: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", s: "The Verge", ai: 1 }],
    ru: [{ u: "https://3dnews.ru/news/rss/", s: "3DNews" },
         { u: "https://www.ixbt.com/export/news.rss", s: "iXBT" },
         { u: "https://rb.ru/feeds/all/", s: "RB.RU" },
         { u: "https://habr.com/ru/rss/hub/artificial_intelligence/all/?fl=ru", s: "Хабр", ai: 1 },
         { u: "https://news.google.com/rss/search?q=%D0%B8%D1%81%D0%BA%D1%83%D1%81%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BD%D1%8B%D0%B9+%D0%B8%D0%BD%D1%82%D0%B5%D0%BB%D0%BB%D0%B5%D0%BA%D1%82&hl=ru&gl=RU&ceid=RU:ru", s: "Google Новости", gn: 1, ai: 1 }],
    fr: [{ u: "https://www.actuia.com/feed/", s: "ActuIA", ai: 1 },
         { u: "https://www.numerama.com/feed/", s: "Numerama" },
         { u: "https://siecledigital.fr/feed/", s: "Siècle Digital" },
         { u: "https://news.google.com/rss/search?q=intelligence+artificielle&hl=fr&gl=FR&ceid=FR:fr", s: "Google Actualités", gn: 1, ai: 1 }]
  };

  var STRONG = {
    ar: [/ذكاء\s*(?:ال)?[اإ]?[صس]طناعي/, /نماذج?\s*لغوية?/, /تعلم\s*الآلة/, /التعلم\s*العميق/, /شبكات?\s*عصبية/, /روبوت/,
         /شات\s*جي\s*بي\s*تي/, /جيميناي/, /كوبايلوت/, /ميدجورني/, /ديب\s*سيك/, /أوبن\s*إيه\s*آي/, /ذكاء\s*(?:ال)?توليدي/,
         /\bgpt\b/i, /\bllms?\b/i, /\bopenai\b/i, /\banthropic\b/i, /\bgemini\b/i, /\bclaude\b/i, /\bcopilot\b/i,
         /\bmidjourney\b/i, /\bdeepmind\b/i, /\bnvidia\b/i, /\bchatgpt\b/i, /\bdeepseek\b/i, /\bqwen\b/i,
         /\bgrok\b/i, /\bllama\b/i, /\bmistral\b/i, /\bsora\b/i, /\bxai\b/i, /\bai\b/i],
    en: [/artificial intelligence/i, /machine learning/i, /deep learning/i, /neural net/i, /large language model/i,
         /generative ai/i, /\bllms?\b/i, /\bai\b/i, /\bopenai\b/i, /\banthropic\b/i, /\bchatgpt\b/i, /\bgpt/i,
         /\bgemini\b/i, /\bclaude\b/i, /\bcopilot\b/i, /\bmidjourney\b/i, /\bdeepmind\b/i, /\bnvidia\b/i,
         /\bhugging face\b/i, /\bdeepseek\b/i, /\bqwen\b/i, /\bgrok\b/i, /\bllama\b/i, /\bmistral\b/i,
         /\bsora\b/i, /\bxai\b/i, /\bagentic\b/i, /robot/i],
    ru: [/искусственн\w*\s+интеллект/i, /нейросет/i, /машинн\w+\s+обучени/i, /глубок\w+\s+обучени/i,
         /языков\w+\s+модел/i, /генеративн/i, /\bии\b/i, /\bllm\b/i, /\bopenai\b/i, /\bchatgpt\b/i, /\bgpt/i,
         /\banthropic\b/i, /\bclaude\b/i, /\bgemini\b/i, /\bdeepmind\b/i, /\bnvidia\b/i, /\bdeepseek\b/i,
         /\bqwen\b/i, /\bgrok\b/i, /\bllama\b/i, /\bmistral\b/i],
    fr: [/intelligence artificielle/i, /apprentissage automatique/i, /apprentissage profond/i, /réseau\w*\s+de neurones/i,
         /mod[eè]les?\s+de langage/i, /\bia\b/i, /\bllm\b/i, /\bopenai\b/i, /\bchatgpt\b/i, /\bgpt/i,
         /\banthropic\b/i, /\bclaude\b/i, /\bgemini\b/i, /\bdeepmind\b/i, /\bnvidia\b/i, /\bdeepseek\b/i,
         /\bqwen\b/i, /\bgrok\b/i, /\bllama\b/i, /\bmistral\b/i, /\bsora\b/i, /génératif/i]
  };
  var DENY = {
    ar: ["احتباس حراري", "تغير المناخ", "درجات الحرارة", "المناخ", "الطقس", "كرة القدم", "مباراة", "الدوري", "أولمبياد",
         "منتخب", "انتخابات", "برلمان", "الحكومة", "حرب", "غزة", "إيران", "أسعار الفائدة", "التضخم", "البنك المركزي",
         "بطاقات الائتمان", "احتيال", "قراصنة", "فيروس", "جريمة", "مقتل", "اعتقال", "مشاهير", "زواج", "طلاق", "الذهب",
         "الدولار", "البورصة", "عقارات", "سياحة", "رمضان", "ثغرة", "تسريب بيانات", "برمجية خبيثة", "هجوم إلكتروني"],
    en: ["climate", "global warming", "temperature", "election", "senate", "congress", "war in", "football", "basketball",
         "olympi", "celebrity", "murder", "arrest", "stock market", "inflation", "interest rate", "credit card", "fraud",
         "ransomware", "malware", "phishing", "data breach", "weather", "real estate", "vulnerability",
         "cyberattack", "zero-day", "patch tuesday", "exploit"],
    ru: ["климат", "потеплен", "температур", "выборы", "парламент", "война", "футбол", "матч", "олимпи", "инфляц",
         "ключевая ставка", "мошенник", "взлом", "вирус", "убийств", "арест", "погода", "курс доллара",
         "уязвим", "кибератак", "утечк"],
    fr: ["climat", "réchauffement", "température", "élection", "parlement", "guerre", "football", "match", "olympi",
         "inflation", "taux directeur", "fraude", "piratage", "virus", "meurtre", "arrestation", "météo",
         "faille", "vulnérabilit", "cyberattaque", "rançongiciel"]
  };
  function strongHits(text, lang) {
    var rs = STRONG[lang] || STRONG.en, n = 0;
    for (var i = 0; i < rs.length; i++) if (rs[i].test(text)) n++;
    return n;
  }
  function aiOk(title, desc, lang, topic) {
    var t = String(title || "").toLowerCase(), b = t + " " + String(desc || "").toLowerCase();
    if (strongHits(t, lang)) return true;
    var dn = DENY[lang] || DENY.en;
    for (var i = 0; i < dn.length; i++) if (t.indexOf(dn[i]) > -1) return false;
    var n = strongHits(b, lang);
    return topic ? n >= 1 : n >= 2;
  }

  var t = function (k) { return (I18N[state.lang] || I18N.ar)[k] || k; };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }

  function relTime(iso) {
    if (!iso) return "";
    var d = new Date(iso), now = Date.now(), diff = (now - d.getTime()) / 1000;
    var rtf = new Intl.RelativeTimeFormat(t("locale"), { numeric: "auto" });
    if (isNaN(diff)) return "";
    if (diff < 60) return t("now");
    if (diff < 3600) return rtf.format(-Math.round(diff / 60), "minute");
    if (diff < 86400) return rtf.format(-Math.round(diff / 3600), "hour");
    if (diff < 604800) return rtf.format(-Math.round(diff / 86400), "day");
    return d.toLocaleDateString(t("locale"), { day: "numeric", month: "short", year: "numeric" });
  }
  function hhmm(d) { return d.toLocaleTimeString(t("locale"), { hour: "2-digit", minute: "2-digit" }); }
  function allItems(lang) {
    var live = state.live[lang] || [];
    var baked = (DATA.baked && DATA.baked[lang]) || [];
    var seen = {}, out = [];
    live.concat(baked).forEach(function (it) {
      var k = (it.title || "").replace(/\W+/g, "").slice(0, 60);
      if (!k || seen[k]) return;
      seen[k] = 1; out.push(it);
    });
    out.sort(function (a, b) { return (b.ts || "").localeCompare(a.ts || ""); });
    return out;
  }

  var LIVE = [
    { name: "OpenAI", url: "https://www.youtube.com/@OpenAI/streams", kind: "stream" },
    { name: "Google DeepMind", url: "https://www.youtube.com/@GoogleDeepMind/streams", kind: "stream" },
    { name: "Artificial Analysis", url: "https://artificialanalysis.ai", kind: "ranking" },
    { name: "Hugging Face · trending", url: "https://huggingface.co/models?sort=trending", kind: "ranking" },
    { name: "OpenAI Newsroom", url: "https://openai.com/news/", kind: "newsroom" },
    { name: "Anthropic News", url: "https://www.anthropic.com/news", kind: "newsroom" },
    { name: "Google AI Blog", url: "https://blog.google/technology/ai/", kind: "newsroom" },
    { name: "DeepMind Blog", url: "https://deepmind.google/discover/blog/", kind: "newsroom" }
  ];
  var KIND = {
    ar: { stream: "بث مباشر", ranking: "ترتيب حي", newsroom: "غرفة أخبار" },
    en: { stream: "Live stream", ranking: "Live ranking", newsroom: "Newsroom" },
    ru: { stream: "Прямой эфир", ranking: "Живой рейтинг", newsroom: "Новости" },
    fr: { stream: "Direct", ranking: "Classement en direct", newsroom: "Rédaction" }
  };

  function cardNode(it) {
    var a = el("a", "card reveal");
    a.href = it.link; a.target = "_blank"; a.rel = "noopener";
    var media = el("div", "card-media");
    var im = el("img"); im.src = it.img; im.alt = ""; im.loading = "lazy";
    im.onerror = function () { a.style.display = "none"; };
    media.appendChild(im); a.appendChild(media);
    var body = el("div", "card-body");
    body.appendChild(el("div", "card-src", it.source || ""));
    body.appendChild(el("h3", "card-title", it.title));
    if (it.d) body.appendChild(el("p", "card-desc", it.d));
    body.appendChild(el("div", "card-time", relTime(it.ts)));
    a.appendChild(body);
    return a;
  }

  function featureCard(it) {
    var a = el("a", "feature");
    a.href = it.link; a.target = "_blank"; a.rel = "noopener";
    var im = el("img"); im.src = it.img; im.alt = ""; a.appendChild(im);
    var b = el("div", "feature-body");
    b.appendChild(el("div", "feature-src", it.source || ""));
    b.appendChild(el("h2", "feature-title", it.title));
    if (it.d) b.appendChild(el("p", "feature-dek", it.d));
    b.appendChild(el("div", "card-time", relTime(it.ts)));
    a.appendChild(b);
    return a;
  }

  function miniCard(it) {
    var a = el("a", "mini");
    a.href = it.link; a.target = "_blank"; a.rel = "noopener";
    var im = el("img"); im.src = it.img; im.alt = ""; im.loading = "lazy"; a.appendChild(im);
    var b = el("div", "mini-body");
    b.appendChild(el("div", "mini-src", it.source || ""));
    b.appendChild(el("h3", null, it.title));
    a.appendChild(b);
    return a;
  }

  function renderNews() {
    var host = $("#news-body");
    var items = allItems(state.lang).filter(function (i) { return i.img; });
    var filtered = state.filter === "all" ? items : items.filter(function (i) { return i.cat === state.filter; });
    host.innerHTML = "";
    if (!filtered.length) { host.appendChild(el("p", "empty", t("noResults"))); return; }
    var row = el("div", "feature-row");
    row.appendChild(featureCard(filtered[0]));
    var side = el("div", "feature-side");
    filtered.slice(1, 3).forEach(function (it) { side.appendChild(miniCard(it)); });
    row.appendChild(side);
    host.appendChild(row);
    var rest = filtered.slice(3);
    var cards = el("div", "cards");
    rest.slice(0, state.shown).forEach(function (it) { cards.appendChild(cardNode(it)); });
    host.appendChild(cards);
    if (rest.length > state.shown) {
      var w = el("div", "more-wrap"); var b = el("button", "btn", t("loadMore"));
      b.onclick = function () { state.shown += 9; renderNews(); };
      w.appendChild(b); host.appendChild(w);
    }
    var fc = $("#feed-count"); if (fc) fc.textContent = filtered.length + " " + t("items");
    renderTicker(items);
    renderFilters();
    observeReveals();
  }

  function renderTicker(items) {
    var track = $("#ticker-track"); track.innerHTML = "";
    var picks = items.slice(0, 10);
    for (var pass = 0; pass < 2; pass++) {
      picks.forEach(function (it) {
        var a = el("a", "ticker-item", it.title);
        a.href = it.link; a.target = "_blank"; a.rel = "noopener";
        track.appendChild(a);
      });
    }
  }

  function renderLive() {
    var rail = $("#live-rail"); if (!rail) return;
    rail.innerHTML = "";
    var kinds = KIND[state.lang] || KIND.en;
    LIVE.forEach(function (x) {
      var a = el("a", "live-card");
      a.href = x.url; a.target = "_blank"; a.rel = "noopener";
      var top = el("div", "live-card-top"); top.appendChild(el("i")); top.appendChild(el("span", null, kinds[x.kind]));
      a.appendChild(top);
      a.appendChild(el("div", "live-card-name", x.name));
      a.appendChild(el("div", "live-card-note", t("visitLive") + " ↗"));
      rail.appendChild(a);
    });
  }

  function renderFilters() {
    var host = $("#filters"); if (!host) return;
    host.innerHTML = "";
    var opts = ["all"].concat(CATS);
    opts.forEach(function (c) {
      var b = el("button", "filter" + (state.filter === c ? " is-active" : ""), t(c));
      b.type = "button";
      b.onclick = function () { state.filter = c; state.shown = 12; renderNews(); };
      host.appendChild(b);
    });
  }

  var io = null;
  function observeReveals() {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach(function (n) { n.classList.add("in"); });
      return;
    }
    if (!io) io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    document.querySelectorAll(".reveal:not(.in)").forEach(function (n) { io.observe(n); });
  }

  function renderCourses() {
    var host = $("#courses-body"); host.innerHTML = "";
    var grid = el("div", "course-grid");
    DATA.courses.forEach(function (c) {
      var a = el("a", "course-card"); a.href = c.url; a.target = "_blank"; a.rel = "noopener";
      var top = el("div", "course-top");
      top.appendChild(el("span", "badge", t(c.level)));
      top.appendChild(el("span", "badge " + (c.price === "free" ? "free" : "paid"), t(c.price)));
      a.appendChild(top);
      a.appendChild(el("h3", null, c.title[state.lang] || c.title.en));
      a.appendChild(el("p", null, c.desc[state.lang] || c.desc.en));
      var foot = el("div", "course-foot");
      foot.appendChild(el("span", null, c.provider));
      foot.appendChild(el("span", null, c.dur + " · " + t("openCourse")));
      a.appendChild(foot);
      grid.appendChild(a);
    });
    host.appendChild(grid);
  }

  function renderTools() {
    var host = $("#tools-body"); host.innerHTML = "";
    var byCat = {};
    DATA.tools.forEach(function (x) { (byCat[x.cat] = byCat[x.cat] || []).push(x); });
    ["chat", "search", "image", "video", "audio", "code", "infra"].filter(function (c) { return byCat[c]; }).forEach(function (cat) {
      var head = el("div", "section-head"); head.appendChild(el("h2", null, t(cat))); head.appendChild(el("div", "rule"));
      head.appendChild(el("span", "count", byCat[cat].length + ""));
      host.appendChild(head);
      var grid = el("div", "tool-grid");
      byCat[cat].forEach(function (x) {
        var a = el("a", "tool-card"); a.href = x.url; a.target = "_blank"; a.rel = "noopener";
        var h = el("div", "tool-head");
        var av = el("div", "tool-avatar", (x.name || "?").slice(0, 1).toUpperCase());
        h.appendChild(av);
        var nm = el("div"); nm.appendChild(el("div", "tool-name", x.name)); nm.appendChild(el("div", "tool-by", x.by));
        h.appendChild(nm); a.appendChild(h);
        a.appendChild(el("p", "tool-desc", x.desc[state.lang] || x.desc.en));
        grid.appendChild(a);
      });
      host.appendChild(grid);
    });
    var ph = el("div", "section-head"); ph.appendChild(el("h2", null, t("platformsTitle"))); ph.appendChild(el("div", "rule"));
    host.appendChild(ph);
    var ps = el("div", "platform-strip");
    DATA.platforms.forEach(function (p) {
      var a = el("a", "platform"); a.href = p.url; a.target = "_blank"; a.rel = "noopener";
      a.appendChild(el("span", null, p.name)); a.appendChild(el("span", "arrow", "↗"));
      ps.appendChild(a);
    });
    host.appendChild(ps);
  }

  function setStatus(kind, txt) {
    var dot = $("#live-dot"), st = $("#status-text");
    dot.className = "live-dot" + (kind === "live" ? "" : " is-baked");
    st.textContent = txt;
  }

  function applyLang(lang, skipFetch) {
    state.lang = lang; state.shown = 12;
    var L = I18N[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = L.dir;
    $("#brand-tag").textContent = L.brandTag;
    $("#nav-news").textContent = L.navNews;
    $("#nav-courses").textContent = L.navCourses;
    $("#nav-tools").textContent = L.navTools;
    $("#refresh-label").textContent = L.refresh;
    var rn = $("#refresh-now"); if (rn) rn.textContent = L.refreshNow;
    $("#ticker-label").textContent = L.breaking;
    var set = function (sel, txt) { var n = $(sel); if (n) n.textContent = txt; };
    set("#hero-kicker", L.heroKicker); set("#hero-title", L.heroTitle); set("#hero-dek", L.heroDek);
    set("#cta-latest", L.ctaLatest); set("#cta-courses", L.ctaCourses);
    set("#live-title", L.liveTitle); set("#live-note", L.liveNote); set("#feed-title", L.feedTitle);
    $("#courses-title").textContent = L.coursesTitle;
    $("#courses-intro").textContent = L.coursesIntro;
    $("#tools-title").textContent = L.toolsTitle;
    $("#tools-intro").textContent = L.toolsIntro;
    $("#about-text").textContent = L.about;
    $("#rights-text").textContent = L.rights;
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    var bn = $(".brand-name"); if (bn) bn.textContent = lang === "ar" ? "نبض الذكاء" : "AI Pulse";
    document.title = (lang === "ar" ? "نبض الذكاء — أخبار الذكاء الاصطناعي" : "AI Pulse — AI news, as it happens");
    renderNews(); renderCourses(); renderTools(); renderLive();
    try { localStorage.setItem("aipulse.lang", lang); } catch (e) {}
    if (!skipFetch) refresh(true);
  }

  function setView(v) {
    state.view = v;
    ["news", "courses", "tools"].forEach(function (x) {
      $("#view-" + x).hidden = x !== v;
      $("#nav-" + x).classList.toggle("is-active", x === v);
    });
    if (history.replaceState) history.replaceState(null, "", "#/" + v);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  var PROXIES = [
    function (u) { return "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(u) + "&count=40"; },
    function (u) { return "https://api.allorigins.win/raw?url=" + encodeURIComponent(u); },
    function (u) { return "https://corsproxy.io/?url=" + encodeURIComponent(u); }
  ];
  var proxyRank = 0;

  var KW = {
    ar: { models: ["نموذج", "نماذج", "إصدار", "مساعد", "شات", "gpt", "llm"], business: ["استثمار", "تمويل", "شركة", "صفقة", "مليار", "مليون", "أرباح", "اندماج", "توظيف"], policy: ["تنظيم", "قانون", "حكومة", "سياسة", "خصوصية", "أمان", "حظر", "قضية", "أخلاق"], research: ["بحث", "دراسة", "باحثون", "ورقة", "جامعة", "اكتشاف"], tools: ["أداة", "تطبيق", "منصة", "إضافة", "ميزة"] },
    en: { models: ["model", "models", "release", "launch", "assistant", "chatbot", "gpt", "llm"], business: ["funding", "raises", "valuation", "deal", "billion", "million", "revenue", "ipo", "acquisition", "startup"], policy: ["regulat", "law", "government", "policy", "privacy", "safety", "ban", "lawsuit", "act", "ethics"], research: ["research", "study", "researchers", "paper", "university", "benchmark", "breakthrough"], tools: ["tool", "app", "platform", "plugin", "feature"] },
    ru: { models: ["модель", "модели", "выпуск", "запуск", "ассистент", "gpt", "llm"], business: ["инвестиц", "раунд", "миллиард", "выручк", "сделк", "компани", "стартап"], policy: ["регулир", "закон", "правительств", "политик", "приватност", "безопасн", "запрет", "суд"], research: ["исследован", "учёные", "ученые", "статья", "университет", "бенчмарк"], tools: ["инструмент", "приложение", "платформа", "функци", "интеграц"] },
    fr: { models: ["modèle", "modèles", "lancement", "assistant", "chatbot", "gpt", "llm"], business: ["levée", "financement", "milliard", "valorisation", "revenus", "acquisition", "startup"], policy: ["réglement", "loi", "gouvernement", "politique", "vie privée", "sécurité", "interdiction", "procès"], research: ["recherche", "étude", "chercheurs", "université", "benchmark", "percée"], tools: ["outil", "application", "plateforme", "fonctionnalité", "intégration"] }
  };

  function classify(title, lang) {
    var s = String(title || "").toLowerCase(), best = "general", score = 0;
    var kw = KW[lang] || KW.en;
    Object.keys(kw).forEach(function (cat) {
      var sc = kw[cat].filter(function (k) { return s.indexOf(k) > -1; }).length;
      if (sc > score) { best = cat; score = sc; }
    });
    return best;
  }

  function normItem(o, feed, lang) {
    var title = (o.title || "").trim();
    var source = feed.s;
    if (feed.gn) {
      var m = title.match(/\s-\s([^-]{2,40})$/);
      if (m) { source = m[1].trim(); title = title.slice(0, m.index).trim(); }
    }
    var img = o.img || "";
    if (!img && o.enclosure && /image|\.(jpg|jpeg|png|webp)/i.test((o.enclosure.link || "") + (o.enclosure.type || ""))) img = o.enclosure.link;
    if (!img && o.description) { var im = String(o.description).match(/<img[^>]+src=["']([^"']+)["']/i); if (im) img = im[1]; }
    var ts = o.ts || o.pubDate || "";
    var d = new Date(ts);
    ts = isNaN(d.getTime()) ? "" : d.toISOString();
    if (!aiOk(title, o.description || "", lang, !!feed.ai)) return null;
    var dek = String(o.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    var tn = title.toLowerCase().replace(/\W+/g, "").slice(0, 40);
    if (!tn || dek.toLowerCase().replace(/\W+/g, "").indexOf(tn) > -1 || dek.length < 50) dek = "";
    else if (dek.length > 190) dek = dek.slice(0, 187).replace(/\s\S*$/, "") + "…";
    return { title: title, link: o.link || "", source: source, img: img, ts: ts, cat: classify(title, lang), d: dek };
  }

  function parseRss2Json(j, feed, lang) {
    if (!j || j.status !== "ok" || !j.items) return [];
    return j.items.map(function (it) {
      return normItem({ title: it.title, link: it.link, pubDate: it.pubDate, description: it.description, img: it.thumbnail || "", enclosure: it.enclosure }, feed, lang);
    }).filter(function (x) { return x && x.title && x.link; });
  }

  function parseXml(text, feed, lang) {
    var doc = new DOMParser().parseFromString(text, "text/xml");
    var nodes = Array.prototype.slice.call(doc.querySelectorAll("item"));
    if (!nodes.length) nodes = Array.prototype.slice.call(doc.getElementsByTagName("entry"));
    return nodes.map(function (n) {
      function txt(tag) { var e = n.getElementsByTagName(tag)[0]; return e ? (e.textContent || "").trim() : ""; }
      var link = txt("link");
      if (!link) { var le = n.getElementsByTagName("link")[0]; if (le && le.getAttribute) link = le.getAttribute("href") || ""; }
      var img = "";
      ["media:content", "media:thumbnail"].forEach(function (tag) {
        if (img) return; var e = n.getElementsByTagName(tag)[0];
        if (e && e.getAttribute && e.getAttribute("url")) img = e.getAttribute("url");
      });
      if (!img) { var enc = n.getElementsByTagName("enclosure")[0]; if (enc && enc.getAttribute) { var eu = enc.getAttribute("url") || ""; if (/image|\.(jpg|jpeg|png|webp)/i.test(eu)) img = eu; } }
      var desc = txt("description") || txt("summary");
      if (!img) { var im = desc.match(/<img[^>]+src=["']([^"']+)["']/i); if (im) img = im[1]; }
      return normItem({ title: txt("title"), link: link, pubDate: txt("pubDate") || txt("updated") || txt("published"), description: desc, img: img }, feed, lang);
    }).filter(function (x) { return x && x.title && x.link; });
  }

  function fetchFeed(feed, lang) {
    var order = [proxyRank].concat([0, 1, 2].filter(function (i) { return i !== proxyRank; }));
    var i = 0;
    function attempt() {
      if (i >= order.length) return Promise.resolve([]);
      var pi = order[i++];
      return fetch(PROXIES[pi](feed.u), { mode: "cors", cache: "no-store" }).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return pi === 0 ? r.json().then(function (j) { return parseRss2Json(j, feed, lang); })
                       : r.text().then(function (x) { return parseXml(x, feed, lang); });
      }).then(function (items) {
        if (items && items.length) { proxyRank = pi; return items; }
        throw new Error("empty");
      }).catch(function () { return attempt(); });
    }
    return attempt();
  }

  var REFRESH_MS = 4 * 60 * 1000, nextAt = 0, busy = false, lastOk = 0;

  function refresh(force) {
    if (busy) return;
    if (!force && Date.now() < nextAt) return;
    busy = true;
    var lang = state.lang;
    setStatus("wait", t("loading"));
    var feeds = FEEDS[lang] || [];
    Promise.all(feeds.map(function (f) { return fetchFeed(f, lang).catch(function () { return []; }); })).then(function (results) {
      var flat = [];
      results.forEach(function (arr) { flat = flat.concat(arr); });
      if (flat.length) {
        state.live[lang] = flat;
        lastOk = Date.now();
        var n = allItems(lang).length;
        setStatus("live", t("updated") + " " + hhmm(new Date(lastOk)) + " · " + n + " " + t("items"));
      } else {
        setStatus("baked", t("offline"));
      }
      state.shown = 12;
      if (state.view === "news") renderNews();
    }).catch(function () { setStatus("baked", t("offline")); })
      .then(function () { busy = false; nextAt = Date.now() + REFRESH_MS; });
  }

  function tick() {
    var left = Math.max(0, nextAt - Date.now());
    var s = Math.round(left / 1000);
    var mm = Math.floor(s / 60), ss = s % 60;
    var c = $("#countdown");
    if (c) c.textContent = document.hidden ? "" : (t("next") + " " + mm + ":" + (ss < 10 ? "0" : "") + ss);
    if (left <= 0 && !busy && !document.hidden) refresh(false);
  }

  var REMOTE_DATA = [
    "https://raw.githubusercontent.com/aipulse-live/aipulse-site/main/data/news.json",
    "https://cdn.jsdelivr.net/gh/aipulse-live/aipulse-site@main/data/news.json"
  ];
  function loadRemoteNews() {
    function next(i) {
      if (i >= REMOTE_DATA.length) return;
      var url = REMOTE_DATA[i] + (i === 0 ? "?v=" + Date.now() : "");
      fetch(url, { cache: "no-store" }).then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      }).then(function (j) {
        if (!j || !j.baked) throw new Error("bad payload");
        Object.keys(j.baked).forEach(function (lang) {
          if (!j.baked[lang] || !j.baked[lang].length) return;
          var seen = {}, merged = [];
          j.baked[lang].concat((DATA.baked && DATA.baked[lang]) || []).forEach(function (it) {
            var k = String(it.title || "").replace(/\W+/g, "").slice(0, 60);
            if (!k || seen[k]) return;
            seen[k] = 1; merged.push(it);
          });
          DATA.baked[lang] = merged;
        });
        if (j.builtAt) {
          DATA.builtAt = j.builtAt;
          var b = document.getElementById("built-at");
          if (b) b.textContent = t("built") + " " + j.builtAt.slice(0, 16).replace("T", " ") + " UTC";
        }
        if (state.view === "news") renderNews();
      }).catch(function () { next(i + 1); });
    }
    next(0);
  }

  function init() {
    var saved = "ar";
    try { saved = localStorage.getItem("aipulse.lang") || "ar"; } catch (e) {}
    var q = (location.search.match(/[?&]lang=(ar|en|ru|fr)\b/) || [])[1];
    if (q) saved = q;
    if (!I18N[saved]) saved = "ar";
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.onclick = function () { applyLang(b.getAttribute("data-lang")); };
    });
    document.querySelectorAll("[data-view]").forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); setView(a.getAttribute("data-view")); };
    });
    $("#refresh-btn").onclick = function () { refresh(true); };
    var b = $("#built-at"); if (b) b.textContent = t("built") + " " + DATA.builtAt.replace("T", " ").replace("+00:00", " UTC");
    applyLang(saved, true);
    var h = (location.hash || "").replace(/^#\//, "");
    setView(["news", "courses", "tools"].indexOf(h) > -1 ? h : "news");
    refresh(true);
    loadRemoteNews();
    nextAt = Date.now() + REFRESH_MS;
    setInterval(tick, 1000);
    var hdr = $("#site-header");
    window.addEventListener("scroll", function () {
      if (hdr) hdr.classList.toggle("scrolled", window.scrollY > 12);
    }, { passive: true });
    var stage = document.querySelector(".orb-stage"), orb = $("#orb");
    if (stage && orb && window.matchMedia("(pointer:fine)").matches) {
      stage.addEventListener("mousemove", function (e) {
        var r = stage.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        orb.style.transform = "rotateX(" + (-16 - y * 18) + "deg) rotateY(" + (x * 26) + "deg)";
      });
      stage.addEventListener("mouseleave", function () { orb.style.transform = ""; });
    }
    observeReveals();
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && Date.now() - lastOk > 5 * 60 * 1000) refresh(true);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();


})();
