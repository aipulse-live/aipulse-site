# -*- coding: utf-8 -*-
"""Build AI Pulse: fetch AI news feeds in 4 languages, bake a static fallback,
and emit one self-contained index.html."""
import json, re, html, sys, os, time
import urllib.request, urllib.parse
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.abspath(__file__))
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"

GN = "https://news.google.com/rss/search?q={q}&hl={hl}&gl={gl}&ceid={ceid}"

FEEDS = {
 "ar": [
   {"url": "https://www.bing.com/news/search?q=" + urllib.parse.quote_plus('"الذكاء الاصطناعي"') + "&format=rss&setlang=ar&cc=EG",
    "source": "Bing News", "ai": True, "resolve": True},
   {"url": "https://www.bing.com/news/search?q=ChatGPT&format=rss&setlang=ar&cc=EG",
    "source": "Bing News", "ai": True, "resolve": True},
   {"url": "https://www.bing.com/news/search?q=OpenAI&format=rss&setlang=ar&cc=EG",
    "source": "Bing News", "ai": True, "resolve": True},
   {"url": "https://www.bing.com/news/search?q=" + urllib.parse.quote_plus("نماذج لغوية") + "&format=rss&setlang=ar&cc=EG",
    "source": "Bing News", "ai": True, "resolve": True},
   {"url": "https://feeds.bbci.co.uk/arabic/rss.xml", "source": "BBC عربي", "ai": False},
   {"url": "https://www.france24.com/ar/rss", "source": "فرانس 24", "ai": False},
   {"url": "https://arabic.rt.com/rss/", "source": "RT عربي", "ai": False},
   {"url": "https://arabhardware.net/feed", "source": "عرب هاردوير", "ai": False},
   {"url": "https://www.aitnews.com/feed", "source": "البوابة التقنية", "ai": False},
   {"url": "https://www.tech-wd.com/wd/feed", "source": "عالم التقنية", "ai": False},
   {"url": "https://rss.dw.com/rdf/rss-ar-all", "source": "DW عربية", "ai": False},
 ],
 "en": [
   {"url": "https://arstechnica.com/ai/feed/", "source": "Ars Technica", "ai": True},
   {"url": "https://www.wired.com/feed/tag/ai/latest/rss", "source": "WIRED", "ai": True},
   {"url": "https://techcrunch.com/category/artificial-intelligence/feed/", "source": "TechCrunch", "ai": True},
   {"url": "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", "source": "The Verge", "ai": True},
   {"url": "https://the-decoder.com/feed/", "source": "The Decoder", "ai": True},
   {"url": "https://blogs.nvidia.com/feed/", "source": "NVIDIA", "ai": False},
   {"url": "https://www.technologyreview.com/topic/artificial-intelligence/feed", "source": "MIT Technology Review", "ai": True},
 ],
 "ru": [
   {"url": "https://3dnews.ru/news/rss/", "source": "3DNews", "ai": False},
   {"url": "https://www.ixbt.com/export/news.rss", "source": "iXBT", "ai": False},
   {"url": "https://rb.ru/feeds/all/", "source": "RB.RU", "ai": False},
   {"url": "https://habr.com/ru/rss/hub/artificial_intelligence/all/?fl=ru", "source": "Хабр", "ai": True},
 ],
 "fr": [
   {"url": "https://www.actuia.com/feed/", "source": "ActuIA", "ai": True},
   {"url": "https://www.numerama.com/feed/", "source": "Numerama", "ai": False},
   {"url": "https://siecledigital.fr/feed/", "source": "Siècle Digital", "ai": False},
 ],
}

STRONG = {
 "ar": [r"ذكاء\s*(?:ال)?[اإ]?[صس]طناعي", r"نماذج?\s*لغوية?", r"تعلم\s*الآلة", r"التعلم\s*العميق", r"شبكات?\s*عصبية",
        r"روبوت", r"شات\s*جي\s*بي\s*تي", r"جيميناي", r"كوبايلوت", r"ميدجورني", r"ديب\s*سيك", r"أوبن\s*إيه\s*آي",
        r"هايبر", r"ذكاء\s*(?:ال)?توليدي", r"الوكلاء\s*الأذكياء",
        r"\bgpt\b", r"\bllm\b", r"\bllms\b", r"\bopenai\b", r"\banthropic\b", r"\bgemini\b", r"\bclaude\b",
        r"\bcopilot\b", r"\bmidjourney\b", r"\bdeepmind\b", r"\bnvidia\b", r"\bchatgpt\b", r"\bdeepseek\b",
        r"\bqwen\b", r"\bgrok\b", r"\bllama\b", r"\bmistral\b", r"\bsora\b", r"\bxai\b", r"\bai\b"],
 "en": [r"artificial intelligence", r"machine learning", r"deep learning", r"neural net", r"large language model",
        r"generative ai", r"\bllms?\b", r"\bai\b", r"\bopenai\b", r"\banthropic\b", r"\bchatgpt\b", r"\bgpt-?\d?\b",
        r"\bgemini\b", r"\bclaude\b", r"\bcopilot\b", r"\bmidjourney\b", r"\bdeepmind\b", r"\bnvidia\b",
        r"\bhugging face\b", r"\bdeepseek\b", r"\bqwen\b", r"\bgrok\b", r"\bllama\b", r"\bmistral\b",
        r"\bsora\b", r"\bxai\b", r"\bagentic\b", r"\brobot", r"\btransformer model"],
 "ru": [r"искусственн\w*\s+интеллект", r"нейросет", r"машинн\w+\s+обучени", r"глубок\w+\s+обучени",
        r"языков\w+\s+модел", r"генеративн", r"\bии\b", r"\bllm\b", r"\bopenai\b", r"\bchatgpt\b",
        r"\bgpt\b", r"\banthropic\b", r"\bclaude\b", r"\bgemini\b", r"\bdeepmind\b", r"\bnvidia\b",
        r"\bdeepseek\b", r"\bqwen\b", r"\bgrok\b", r"\bllama\b", r"\bmistral\b", r"\bсора\b", r"\bии-"],
 "fr": [r"intelligence artificielle", r"apprentissage automatique", r"apprentissage profond", r"réseau\w*\s+de neurones",
        r"mod[eè]les?\s+de langage", r"\bia\b", r"\bllm\b", r"\bopenai\b", r"\bchatgpt\b", r"\bgpt\b",
        r"\banthropic\b", r"\bclaude\b", r"\bgemini\b", r"\bdeepmind\b", r"\bnvidia\b", r"\bdeepseek\b",
        r"\bqwen\b", r"\bgrok\b", r"\bllama\b", r"\bmistral\b", r"\bsora\b", r"\bgénératif"],
}

# topics that are not AI news: vetoed unless the headline itself names AI
DENY = {
 "ar": ["احتباس حراري", "تغير المناخ", "درجات الحرارة", "المناخ", "الطقس", "كرة القدم", "مباراة", "الدوري",
        "أولمبياد", "منتخب", "انتخابات", "برلمان", "الحكومة", "حرب", "غزة", "إيران", "أسعار الفائدة", "التضخم",
        "البنك المركزي", "بطاقات الائتمان", "احتيال", "قراصنة", "فيروس", "جريمة", "مقتل", "اعتقال", "مشاهير",
        "زواج", "طلاق", "الذهب", "الدولار", "البورصة", "عقارات", "سياحة", "رمضان",
        "ثغرة", "تسريب بيانات", "برمجية خبيثة", "هجوم إلكتروني"],
 "en": ["climate", "global warming", "temperature", "election", "senate", "congress", "war in", "football",
        "basketball", "olympi", "celebrity", "murder", "arrest", "stock market", "inflation", "interest rate",
        "credit card", "fraud", "ransomware", "malware", "phishing", "data breach", "weather", "real estate",
        "vulnerability", "cyberattack", "zero-day", "patch tuesday", "exploit"],
 "ru": ["климат", "потеплен", "температур", "выборы", "парламент", "война", "футбол", "матч", "олимпи",
        "инфляц", "ключевая ставка", "мошенник", "взлом", "вирус", "убийств", "арест", "погода", "курс доллара",
        "уязвим", "кибератак", "утечк"],
 "fr": ["climat", "réchauffement", "température", "élection", "parlement", "guerre", "football", "match",
        "olympi", "inflation", "taux directeur", "fraude", "piratage", "virus", "meurtre", "arrestation", "météo"],
}

_SRE = {k: [re.compile(x, re.I) for x in v] for k, v in STRONG.items()}

def strong_hits(text, lang):
    return sum(1 for r in _SRE.get(lang, _SRE["en"]) if r.search(text))

def ai_ok(title, desc, lang, topic):
    """AI news gate. Headline must name AI, or (topic feeds) body may, or (general
    feeds) two independent AI signals anywhere. Non-AI topics are vetoed unless the
    headline itself names AI."""
    t = (title or "").lower()
    b = t + " " + (desc or "").lower()
    if strong_hits(t, lang):
        return True
    if any(k in t for k in DENY.get(lang, DENY["en"])):
        return False
    n = strong_hits(b, lang)
    return n >= 1 if topic else n >= 2

CATKW = {
 "models": {"ar": ["نموذج", "نماذج", "إصدار", "مساعد", "شات", "gpt", "llm"], "en": ["model", "models", "release", "launch", "assistant", "chatbot", "gpt", "llm"], "ru": ["модель", "модели", "выпуск", "запуск", "ассистент", "gpt", "llm"], "fr": ["modèle", "modèles", "lancement", "assistant", "chatbot", "gpt", "llm"]},
 "business": {"ar": ["استثمار", "تمويل", "شركة", "صفقة", "مليار", "مليون", "أرباح", "أسهم", "اندماج", "توظيف"], "en": ["funding", "raises", "valuation", "deal", "billion", "million", "revenue", "ipo", "acquisition", "hiring", "startup"], "ru": ["инвестиц", "раунд", "миллиард", "выручк", "сделк", "компани", "стартап"], "fr": ["levée", "financement", "milliard", "valorisation", "revenus", "acquisition", "startup", "entreprise"]},
 "policy": {"ar": ["تنظيم", "قانون", "حكومة", "سياسة", "خصوصية", "أمان", "تحذير", "حظر", "قضية", "أخلاق"], "en": ["regulat", "law", "government", "policy", "privacy", "safety", "ban", "lawsuit", "act", "ethics", "copyright"], "ru": ["регулир", "закон", "правительств", "политик", "приватност", "безопасн", "запрет", "суд", "этик"], "fr": ["réglement", "loi", "gouvernement", "politique", "vie privée", "sécurité", "interdiction", "procès", "éthique"]},
 "research": {"ar": ["بحث", "دراسة", "باحثون", "ورقة", "جامعة", "اكتشاف", "اختبار"], "en": ["research", "study", "researchers", "paper", "university", "benchmark", "breakthrough", "dataset"], "ru": ["исследован", "учёные", "ученые", "статья", "университет", "бенчмарк", "датасет"], "fr": ["recherche", "étude", "chercheurs", "université", "benchmark", "percée"]},
 "tools": {"ar": ["أداة", "تطبيق", "منصة", "إضافة", "ميزة"], "en": ["tool", "app", "platform", "plugin", "feature", "integration"], "ru": ["инструмент", "приложение", "платформа", "функци", "интеграц"], "fr": ["outil", "application", "plateforme", "fonctionnalité", "intégration"]},
}

def fetch(url, tries=2):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/rss+xml,application/xml,text/xml,*/*"})
            with urllib.request.urlopen(req, timeout=25) as r:
                return r.read().decode("utf-8", "ignore")
        except Exception as e:
            if i == tries - 1:
                print("  FETCH FAIL", url[:70], e, file=sys.stderr)
                return ""
            time.sleep(2)

def text_of(el):
    return html.unescape(re.sub(r"<[^>]+>", " ", (el.text or ""))).strip() if el is not None else ""

def first_img(raw):
    m = re.search(r'<img[^>]+src=["\']([^"\']+)["\']', raw or "", re.I)
    return m.group(1) if m else ""

def parse_date(s):
    if not s:
        return None
    s = s.strip()
    try:
        dt = parsedate_to_datetime(s)
    except Exception:
        try:
            dt = datetime.fromisoformat(s.replace("Z", "+00:00"))
        except Exception:
            return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)

def classify(title, lang):
    t = title.lower()
    best, score = "general", 0
    for cat, kw in CATKW.items():
        s = sum(1 for k in kw[lang] if k in t)
        if s > score:
            best, score = cat, s
    return best


def local(el, name):
    for c in el:
        if c.tag.split("}")[-1] == name:
            return c
    return None

def parse_feed(raw, lang, source, ai_only):
    out = []
    try:
        root = ET.fromstring(raw.encode("utf-8"))
    except Exception as e:
        print("  PARSE FAIL", source, e, file=sys.stderr)
        return out
    entries = [e for e in root.iter() if e.tag.split("}")[-1] in ("item", "entry")]
    for it in entries:
        title = text_of(local(it, "title"))
        if not title:
            continue
        link = text_of(local(it, "link"))
        if not link:
            le = local(it, "link")
            link = (le.get("href") if le is not None else "") or ""
        desc = text_of(local(it, "description")) or text_of(local(it, "summary")) or text_of(local(it, "content"))
        date = parse_date(text_of(local(it, "pubDate")) or text_of(local(it, "updated")) or text_of(local(it, "published")))
        src = text_of(local(it, "source")) or source
        if src and " - " + src in title:
            title = title.replace(" - " + src, "").strip()
        img = ""
        for tag in ("content", "thumbnail"):
            for c in it.iter():
                if c.tag.split("}")[-1] == tag and c.get("url") and ("media" in c.tag or tag == "thumbnail"):
                    img = c.get("url"); break
            if img: break
        if not img:
            enc = local(it, "enclosure")
            if enc is not None and (enc.get("type", "").startswith("image") or re.search(r"\.(jpe?g|png|webp)", enc.get("url", ""), re.I)):
                img = enc.get("url", "")
        if not img:
            body = local(it, "encoded")
            img = first_img(desc) or first_img(body.text if body is not None else "")
        if not ai_ok(title, desc, lang, bool(ai_only)):
            continue
        dek = re.sub(r"\s+", " ", desc).strip()
        tn = re.sub(r"\W+", "", title.lower())[:40]
        dn = re.sub(r"\W+", "", dek.lower())
        if not tn or tn in dn or len(dek) < 50:
            dek = ""
        else:
            dek = re.sub(r"\s*[-|–]\s*" + re.escape(src or source) + r"\s*$", "", dek).strip()
            if len(dek) > 190:
                dek = dek[:187].rsplit(" ", 1)[0] + "…"
        out.append({"title": title, "link": link, "source": src or source, "img": img,
                    "ts": date.isoformat() if date else "", "cat": classify(title, lang), "d": dek})
    return out

def norm(t):
    return re.sub(r"\W+", "", t.lower())[:60]

def og_fetch(url):
    """Return (final_url, og_image). Follows redirectors (Bing/Google) to the
    publisher so the stored link and image are the publisher's own."""
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html"})
        with urllib.request.urlopen(req, timeout=15) as r:
            final = r.geturl()
            b = r.read(200000).decode("utf-8", "ignore")
        m = (re.search(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)', b)
             or re.search(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image["\']', b)
             or re.search(r'<meta[^>]+name=["\']twitter:image["\'][^>]+content=["\']([^"\']+)', b))
        if not m:
            return final, ""
        u = m.group(1)
        if "googleusercontent.com" in u and "=s0-w" in u:
            u = re.sub(r"=s0-w\d+", "=s0-w1200", u)
        if u.startswith("//"):
            u = "https:" + u
        return final, u
    except Exception:
        return url, ""

DOMAIN_NAMES = {
 "alarabiya.net": "العربية", "aljazeera.net": "الجزيرة", "skynewsarabia.com": "سكاي نيوز عربية",
 "cnn.com": "CNN", "bbc.com": "BBC", "bbci.co.uk": "BBC", "youm7.com": "اليوم السابع",
 "masrawy.com": "مصراوي", "aawsat.com": "الشرق الأوسط", "alittihad.ae": "الاتحاد", "albayan.ae": "البيان",
 "alkhaleej.ae": "الخليج", "ahram.org.eg": "الأهرام", "asharqbusiness.com": "الشرق للأعمال",
 "asharqalawsat.com": "الشرق الأوسط", "arabic.rt.com": "RT عربي", "dw.com": "DW", "france24.com": "فرانس 24",
 "aitnews.com": "البوابة التقنية", "arabhardware.net": "عرب هاردوير", "tech-wd.com": "عالم التقنية",
 "huffpostarabi.com": "هاف بوست عربي", "eremnews.com": "إرم نيوز", "arab48.com": "عرب 48", "wamda.com": "ومضة",
 "argaam.com": "أرقام", "aleqt.com": "الاقتصادية", "mubasher.info": "مباشر", "alwatannews.net": "الوطن",
 "elwatannews.com": "الوطن", "shorouknews.com": "الشروق", "almasryalyoum.com": "المصري اليوم",
 "alghad.com": "الغد", "noonpost.com": "نون بوست", "ida2at.com": "إضاءات", "raseef22.net": "رصيف22",
 "emaratalyoum.com": "الإمارات اليوم", "unite.ai": "Unite.AI", "bankygate.com": "بانكي جيت",
 "alborsaanews.com": "البورصة", "albawabhnews.com": "البوابة نيوز", "arabicpost.net": "عربي بوست",
 "alhurra.com": "الحرة", "alquds.co.uk": "القدس العربي", "alayam.com": "الأيام", "alroya.om": "الرؤية",
 "alraimedia.com": "الراي", "alqabas.com": "القبس", "aljarida.com": "الجريدة", "elfagr.org": "الفجر",
 "alkhaleej.ae": "الخليج", "alwatan.com.sa": "الوطن", "okaz.com.sa": "عكاظ", "alriyadh.com": "الرياض",
 "3dnews.ru": "3DNews", "ixbt.com": "iXBT", "rb.ru": "RB.RU", "habr.com": "Хабр",
 "actuia.com": "ActuIA", "numerama.com": "Numerama", "siecledigital.fr": "Siècle Digital",
}

def src_from_url(u, fallback):
    m = re.match(r"https?://([^/]+)/?", u or "")
    if not m:
        return fallback
    host = m.group(1).lower()
    if host.startswith("www."):
        host = host[4:]
    for d, name in DOMAIN_NAMES.items():
        if host == d or host.endswith("." + d):
            return name
    return host

def enrich(items):
    """Fetch og:image for items whose feed gave no image, and resolve redirector
    links (Bing News) to the publisher's own URL."""
    todo = [i for i in items if i["link"].startswith("http") and (not i["img"] or i.get("resolve"))]
    if not todo:
        return 0
    from concurrent.futures import ThreadPoolExecutor
    got = 0
    with ThreadPoolExecutor(max_workers=12) as ex:
        for it, (final, img) in zip(todo, ex.map(lambda x: og_fetch(x["link"]), todo)):
            if final and final.startswith("http") and "bing.com" not in final and "news.google.com" not in final:
                it["link"] = final
                it["source"] = src_from_url(final, it["source"])
            if img:
                it["img"] = img
                got += 1
    return got

def collect():
    baked = {}
    for lang, feeds in FEEDS.items():
        items, seen = [], set()
        for f in feeds:
            raw = fetch(f["url"])
            got = parse_feed(raw, lang, f["source"], f["ai"]) if raw else []
            if f.get("gn"):
                for it in got:
                    it["gn"] = True
            print(f"  {lang} {f['source']}: {len(got)}")
            for it in got:
                k = norm(it["title"])
                if k in seen:
                    continue
                seen.add(k)
                items.append(it)
        items.sort(key=lambda x: x["ts"], reverse=True)
        items = items[:48]
        filled = enrich(items)
        withimg = [i for i in items if i["img"]]
        baked[lang] = withimg[:40]
        print(f"{lang}: {len(items)} candidates, og filled {filled}, {len(withimg)} with image, baked {len(baked[lang])}")
    return baked

AR_MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"]

def ar_date(iso):
    try:
        dt = datetime.fromisoformat(iso).astimezone(timezone.utc)
    except Exception:
        return ""
    return f"{dt.day} {AR_MONTHS[dt.month-1]} {dt.year}"

def esc(s):
    return html.escape(s or "", quote=True)

def static_cards(items):
    """Server-rendered Arabic markup so the page still shows news with no JS."""
    items = [i for i in items if i.get("img")]
    if not items:
        return '<p class="empty">لا توجد أخبار محفوظة بعد.</p>'
    h = ['<div class="feature-row">']
    lead = items[0]
    h.append(f'<a class="feature" href="{esc(lead["link"])}" target="_blank" rel="noopener">')
    h.append(f'<img src="{esc(lead["img"])}" alt="">')
    h.append('<div class="feature-body">')
    h.append(f'<div class="feature-src">{esc(lead["source"])}</div>')
    h.append(f'<h2 class="feature-title">{esc(lead["title"])}</h2>')
    if lead.get("d"):
        h.append(f'<p class="feature-dek">{esc(lead["d"])}</p>')
    h.append(f'<div class="card-time">{ar_date(lead["ts"])}</div>')
    h.append('</div></a><div class="feature-side">')
    for it in items[1:3]:
        h.append(f'<a class="mini" href="{esc(it["link"])}" target="_blank" rel="noopener">')
        h.append(f'<img src="{esc(it["img"])}" alt="" loading="lazy">')
        h.append('<div class="mini-body">')
        h.append(f'<div class="mini-src">{esc(it["source"])}</div>')
        h.append(f'<h3>{esc(it["title"])}</h3>')
        h.append('</div></a>')
    h.append('</div></div><div class="cards">')
    for it in items[3:21]:
        h.append(f'<a class="card" href="{esc(it["link"])}" target="_blank" rel="noopener">')
        h.append(f'<div class="card-media"><img src="{esc(it["img"])}" alt="" loading="lazy"></div>')
        h.append('<div class="card-body">')
        h.append(f'<div class="card-src">{esc(it["source"])}</div>')
        h.append(f'<h3 class="card-title">{esc(it["title"])}</h3>')
        if it.get("d"):
            h.append(f'<p class="card-desc">{esc(it["d"])}</p>')
        h.append(f'<div class="card-time">{ar_date(it["ts"])}</div>')
        h.append('</div></a>')
    h.append('</div>')
    return "\n".join(h)

def main():
    print("Fetching feeds...")
    baked = collect()
    import catalog
    tpl = open(os.path.join(ROOT, "src", "template.html"), encoding="utf-8").read()
    css = open(os.path.join(ROOT, "src", "style.css"), encoding="utf-8").read()
    js = open(os.path.join(ROOT, "src", "app.js"), encoding="utf-8").read()
    now = datetime.now(timezone.utc)
    payload = {
        "baked": baked,
        "courses": catalog.COURSES,
        "tools": catalog.TOOLS,
        "platforms": catalog.PLATFORMS,
        "builtAt": now.isoformat(timespec="seconds"),
    }
    if "--data-only" in sys.argv:
        os.makedirs(os.path.join(ROOT, "dist"), exist_ok=True)
        with open(os.path.join(ROOT, "dist", "news.json"), "w", encoding="utf-8") as f:
            json.dump({"baked": baked, "builtAt": payload["builtAt"]}, f, ensure_ascii=False)
        print("Wrote dist/news.json", len(baked.get("ar", [])), "ar items")
        return
    out = (tpl.replace("/*__CSS__*/", css)
              .replace("//__JS__", js)
              .replace("__DATA_JSON__", json.dumps(payload, ensure_ascii=False).replace("</", "<\\/"))
              .replace("__STATIC_AR__", static_cards(baked.get("ar", [])))
              .replace("__BUILT_AT__", now.strftime("%Y-%m-%d %H:%M UTC")))
    dest = os.path.join(ROOT, "dist", "index.html")
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, "w", encoding="utf-8") as f:
        f.write(out)
    print("Wrote", dest, len(out), "bytes")

if __name__ == "__main__":
    main()
