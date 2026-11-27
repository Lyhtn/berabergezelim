// js/ai-chatbot.js — Beraber Gezelim Gezi Asistanı (v4 — Gerçek Gemini API + Kalıcı Oturum + Otomatik Fallback)

const CHAT_API_ENDPOINT = "/api/chat";
const CHAT_SESSION_KEY = "dyg_ai_chat_session_v1";
let previousInteractionId = null;
let isSending = false;
let activeUserLocation = null;
let chatHistory = [];

const qaPairs = {
    "merhaba": "Merhaba! Denizli'yi Geziyoruz'a hoş geldiniz. 37 seçkin Denizli rotası, otobüs hatları (230, 130, 250, 110...) veya termal duraklar hakkında soru sorabilirsiniz.",
    "selam": "Selam! Pamukkale, Laodikeia, Karahayıt, Teleferik, Işıklı Gölü, Buldan veya toplu taşıma hatları hakkında yardımcı olabilirim.",
    "nasılsın": "İyiyim, teşekkürler! Hangi Denizli durağına nasıl gideceğinizi sorabilirsiniz.",
    "nasıl giderim": "37 seçkin Denizli rotası, gerçek belediye otobüs numaraları ve Google Haritalar bağlantıları için <a href='nasilgiderim.html' class='qa-link'>Nasıl Giderim? →</a> sayfasına geçebilirsiniz.",
    "otobüs": "Denizli'de öne çıkan hatlar: Pamukkale &amp; Laodikeia için <strong>230</strong> ve <strong>Otogar Peron 76</strong>; Teleferik için <strong>130 &amp; 131</strong>; Çamlık için <strong>120, 250, 300, 350</strong>; Kaleiçi için <strong>110, 120, 140, 460</strong>. Tüm liste: <a href='nasilgiderim.html' class='qa-link'>Nasıl Giderim? →</a>.",
    "pamukkale otobüs": "Pamukkale'ye <strong>230 numaralı belediye otobüsü</strong> veya Denizli Otogarı alt kat <strong>Peron 76</strong> minibüsleriyle (07:00–23:30, 15–20 dk arayla) ulaşabilirsiniz. Detaylar: <a href='pamukkale.html' class='qa-link'>Pamukkale Rehberi →</a>.",
    "pamukkale": "Pamukkale travertenleri ve Hierapolis'e <strong>230 numaralı otobüs</strong> veya <strong>Otogar Peron 76</strong> minibüsleriyle 25–30 dakikada gidilir. Detaylı rehber: <a href='pamukkale.html' class='qa-link'>Pamukkale Rehberi →</a>.",
    "hierapolis": "Hierapolis 36°C Antik Havuz (<a href='hierapolis-antik-havuz.html' class='qa-link'>Antik Havuz →</a>), Aziz Philippus Martyriumu (<a href='hierapolis-martyrium.html' class='qa-link'>Martyrium →</a>) ve Roma Hamamı Müzesi (<a href='hierapolis-muzesi.html' class='qa-link'>Hierapolis Müzesi →</a>) aynı platodadır.",
    "laodikeia": "Merkeze sadece 6 km mesafedeki Laodikeia Antik Kenti'ne <strong>230</strong> veya <strong>Peron 76</strong> Pamukkale minibüsleriyle (~10–15 dk) gidebilirsiniz. Detaylar: <a href='laodikya.html' class='qa-link'>Laodikeia Antik Kenti →</a>.",
    "laodikya": "Laodikeia Antik Kenti'ne <strong>230</strong> numaralı otobüs veya Otogar <strong>Peron 76</strong> minibüsleriyle (~10–15 dk) ulaşabilirsiniz. Detaylar: <a href='laodikya.html' class='qa-link'>Laodikeia Antik Kenti →</a>.",
    "tripolis": "Yenicekent/Buldan yakınındaki Tripolis Antik Kenti'ne Otogar'dan <strong>Buldan / Yenicekent</strong> minibüsleriyle (~40 dk) gidilir. Detaylar: <a href='tripolis.html' class='qa-link'>Tripolis Antik Kenti →</a>.",
    "akhan": "1253 tarihli Akhan Kervansarayı Ankara karayolu üzerinde merkeze 7 km mesafededir; <strong>230</strong> veya Honaz minibüsleriyle ~15 dk'da ulaşılır. Detaylar: <a href='akhan-kervansarayi.html' class='qa-link'>Akhan Kervansarayı →</a>.",
    "tabae": "Sarp kayalık üzerine kurulu Tabae Antik Kenti (Kale-i Tavas) için Otogar'dan <strong>Kale / Tavas</strong> minibüslerine binebilirsiniz. Detaylar: <a href='tabae-antik-kenti.html' class='qa-link'>Tabae Antik Kenti →</a>.",
    "ışıklı": "Çivril Işıklı Gölü Nilüfer Bahçeleri'ne Otogar'dan <strong>Çivril</strong> minibüsleri ve tekne iskelesiyle ulaşılır (en güzel dönem Mayıs–Ağustos sabahları). Detaylar: <a href='isikli-golu.html' class='qa-link'>Işıklı Gölü Nilüfer →</a>.",
    "nilüfer": "Beyaz nilüferleriyle ünlü Işıklı Gölü için <a href='isikli-golu.html' class='qa-link'>Işıklı Gölü Nilüfer →</a> veya Buldan'daki <a href='suleymanligolu.html' class='qa-link'>Süleymanlı Yayla Gölü →</a> sayfasına bakabilirsiniz.",
    "honaz": "2571m Ege zirvesi Honaz Dağı Milli Parkı'na Otogar'dan <strong>Honaz</strong> minibüsleri veya Cankurtaran yönüyle ~30 dk'da ulaşılır. Detaylar: <a href='honaz-dagi.html' class='qa-link'>Honaz Dağı Milli Parkı →</a>.",
    "incegiz": "380m duvarlı İncegiz (Arapapıştı) Kanyonu için Otogar'dan <strong>Kale</strong> minibüsü + Kemer Barajı geçişi kullanılır. Detaylar: <a href='incegiz-kanyonu.html' class='qa-link'>İncegiz Kanyonu →</a>.",
    "arapapıştı": "Zümrüt suları ve kaya mezarlarıyla ünlü Arapapıştı (İncegiz) Kanyonu için <a href='incegiz-kanyonu.html' class='qa-link'>İncegiz Kanyonu →</a> sayfasına bakın.",
    "termal": "Pamukkale <a href='hierapolis-antik-havuz.html' class='qa-link'>Antik Havuz (36°C) →</a>, <a href='karahayit-kirmizisu.html' class='qa-link'>Karahayıt Kırmızı Su (58°C) →</a> ve <a href='kaklikmagrası.html' class='qa-link'>Kaklık Mağarası →</a> rehberi: <a href='termal-turizm.html' class='qa-link'>Termal Rotalar →</a>.",
    "karahayıt": "58°C Karahayıt Kırmızı Su, Pamukkale'nin 5 km kuzeyindedir. Otogar <strong>Peron 76</strong> veya 230 hattıyla gidebilirsiniz (<a href='karahayit-kirmizisu.html' class='qa-link'>Karahayıt Kırmızı Su →</a>).",
    "colossae": "Honaz eteklerindeki Colossae Antik Kenti için Otogar'dan Honaz minibüslerini kullanabilirsiniz (<a href='colossae-antik-kenti.html' class='qa-link'>Colossae Antik Kenti →</a>).",
    "çardak": "Selçuklu mirası Çardak (Hanabad) Kervansarayı'na Otogar'dan Çardak minibüsleriyle ~45 dk'da ulaşılır (<a href='cardak-kervansarayi.html' class='qa-link'>Çardak Kervansarayı →</a>).",
    "beycesultan": "Çivril'deki 5000 yıllık Tunç Çağı höyüğü için Otogar'dan Çivril minibüslerini kullanabilirsiniz (<a href='beycesultan-hoyugu.html' class='qa-link'>Beycesultan Höyüğü →</a>).",
    "hancalar": "Büyük Menderes üzerindeki 3 kemerli Tarihi Hancalar Köprüsü için Otogar'dan Çal minibüsü kullanılır (<a href='hancalar-koprusu.html' class='qa-link'>Tarihi Hancalar Köprüsü →</a>).",
    "acıgöl": "Çardak doğusundaki beyaz tuz tabanlı Acıgöl Doğa Alanı için Otogar'dan Çardak/Dinar hattı kullanılabilir (<a href='acigol-kus-cenneti.html' class='qa-link'>Acıgöl Doğa Alanı →</a>).",
    "baklan": "1252 Selçuklu anıtı Hüsameddin Gazi Bey Türbesi Baklan ilçesindedir (<a href='husameddin-gazi-turbesi.html' class='qa-link'>Hüsameddin Gazi Türbesi →</a>).",
    "yazır": "Acıpayam'daki 1801 kalem işli Tarihi Yazır Camii ve anıt çınarı için (<a href='yazir-camii.html' class='qa-link'>Tarihi Yazır Camii →</a>) sayfasına bakabilirsiniz.",
    "buldan": "Buldan Tarihi Konağı ve el dokuması çarşısı için Otogar'dan Buldan minibüsleri ~45 dk'da ulaşır (<a href='buldan-tarihi-evleri.html' class='qa-link'>Buldan Konağı &amp; Dokuma →</a>).",
    "balon": "Gün doğumunda Pamukkale travertenleri üzerinde uçan sıcak hava balonları ve yamaç paraşütü detayları: <a href='pamukkale-balon-parasut.html' class='qa-link'>Pamukkale Balon Rotası →</a>.",
    "paraşüt": "Pamukkale sıcak hava balonları ve yamaç paraşütü uçuşları için <a href='pamukkale-balon-parasut.html' class='qa-link'>Pamukkale Balon &amp; Paraşüt →</a> sayfasını inceleyin.",
    "teleferik": "Denizli Teleferik ve Bağbaşı Yaylası'na <strong>130</strong> ve <strong>131</strong> numaralı belediye otobüsleriyle doğrudan <em>Teleferik (1388)</em> durağına gidebilirsiniz. Detaylar: <a href='teleferik.html' class='qa-link'>Teleferik & Bağbaşı →</a>.",
    "bağbaşı": "1400 metre rakımlı Bağbaşı Yaylası'na <strong>130 / 131</strong> otobüsleriyle teleferik alt istasyonuna gidip teleferikle çıkabilirsiniz. Detaylar: <a href='teleferik.html' class='qa-link'>Teleferik & Bağbaşı →</a>.",
    "çamlık": "Çamlık Parkı'na <strong>120, 250, 300</strong> ve <strong>350</strong> numaralı belediye otobüsleriyle yaklaşık 15 dakikada ulaşabilirsiniz. Detaylar: <a href='camlik.html' class='qa-link'>Çamlık Parkı →</a>.",
    "seyir tepesi": "Seyir Tepesi Şehir Ormanı'na <strong>120, 122, 130, 190</strong> hatları ve Kınıklı/PAÜ minibüsleriyle ulaşabilirsiniz. Detaylar: <a href='seyirtepesi.html' class='qa-link'>Seyir Tepesi →</a>.",
    "kaleiçi": "Tarihi Kaleiçi Çarşısı'na <strong>110, 120, 140</strong> ve <strong>460</strong> hatlarıyla 5–10 dakikada ulaşabilirsiniz. Detaylar: <a href='kaleici.html' class='qa-link'>Kaleiçi Çarşısı →</a>.",
    "kent müzesi": "Denizli Kent Müzesi'ne <strong>130, 140, 190, 300</strong> hatlarıyla Delikliçınar çevresinden 5 dakikada yürüyebilirsiniz. Detaylar: <a href='kentmuzesi.html' class='qa-link'>Kent Müzesi →</a>.",
    "horoz": "Delikliçınar Meydanı'ndaki Cam Horoz Heykeli'ne <strong>130, 140, 190, 300, 380</strong> hatlarının tamamı doğrudan gider. Detaylar: <a href='denizli-horozcam-heykeli.html' class='qa-link'>Cam Horoz Heykeli →</a>.",
    "kaklık": "Kaklık Mağarası'na Denizli Otogarı'ndan <strong>Honaz / Kaklık</strong> minibüsleriyle Kaklık merkezine gidip 3 km kısa taksiyle ulaşabilirsiniz. Detaylar: <a href='kaklikmagrası.html' class='qa-link'>Kaklık Mağarası →</a>.",
    "keloğlan": "Keloğlan Mağarası için Denizli Otogarı'ndan <strong>Acıpayam</strong>, ardından <strong>Dodurgalar</strong> minibüslerine binebilirsiniz. Detaylar: <a href='keleglan-magrasi.html' class='qa-link'>Keloğlan Mağarası →</a>.",
    "acıpayam": "Acıpayam Kanyonu'na Otogar'dan Acıpayam minibüsü + ilçe merkezinden taksi veya özel araçla gidilir. Detaylar: <a href='acipayamkanyonu.html' class='qa-link'>Acıpayam Kanyonu →</a>.",
    "kartal gölü": "1903m rakımlı Kartal Gölü için Beyağaç'a minibüsle gidilse de son etap bozuk dağ yolu olduğundan <strong>4x4 arazi aracı</strong> gerekir. Detaylar: <a href='kartal-golu.html' class='qa-link'>Kartal Gölü →</a>.",
    "yemek": "Denizli'de mutlaka tadılması gerekenler: Kaleiçi'nde <strong>Denizli Kebabı</strong>, yazın <strong>Honaz Kirazı</strong>, <strong>Tavas Baklavası</strong> ve <strong>Çameli Fasulyesi</strong>.",
    "kebap": "Meşhur Denizli Kebabı sakız odunu fırınında pişer; Tarihi <a href='kaleici.html' class='qa-link'>Kaleiçi Çarşısı →</a> çevresindeki tarihi kebapçılarda tadabilirsiniz.",
    "otogar": "Denizli Otogarı alt katındaki (bodrum kat) ilçe peronlarından Pamukkale &amp; Laodikeia (Peron 76), Kaklık, Acıpayam, Buldan, Çal, Çivril, Baklan, Güney, Kale ve Beyağaç minibüsleri kalkar.",
    "havaalanı": "Denizli Çardak Havalimanı (DNZ) şehir merkezine servisle yaklaşık 40–45 dakika mesafededir.",
    "ulaşım": "Şehir içi otobüslerde Denizli Kart veya temassız kart geçerlidir. Tüm 37 rota ve canlı GPS sıralama için <a href='nasilgiderim.html' class='qa-link'>Nasıl Giderim? →</a> sayfasına bakın.",
    "iletişim": "Rota önerisi veya sorularınız için <a href='iletisim.html' class='qa-link'>İletişim →</a> sayfasındaki mesaj formunu kullanabilirsiniz.",
    "hakkında": "Proje hikâyesi ve vizyonumuz için <a href='hakkinda.html' class='qa-link'>Hakkında →</a> sayfasını ziyaret edebilirsiniz.",
    "denizli": "Denizli; Pamukkale, Laodikeia, Tripolis gibi antik kentleri, termal kaynakları, Işıklı Gölü, Honaz Dağı ve kanyonlarıyla Ege'nin en zengin keşif şehirlerindendir.",
    "default": "Bunu tam anlayamadım. 'pamukkale', 'laodikeia', 'teleferik', 'ışıklı gölü', 'antik havuz', 'otobüs' veya 'kaleiçi' gibi kelimelerle sorabilirsiniz."
};

function normalizeKey(s) {
    if (!s) return "";
    let t = s.toString().toLowerCase().trim();
    t = t
        .replace(/ç/g, "c")
        .replace(/ğ/g, "g")
        .replace(/ı/g, "i")
        .replace(/İ/g, "i")
        .replace(/ö/g, "o")
        .replace(/ş/g, "s")
        .replace(/ü/g, "u");
    try {
        t = t.normalize("NFD").replace(/\p{Diacritic}/gu, "");
    } catch (e) {}
    return t.replace(/[^a-z0-9\s]+/g, " ").replace(/\s+/g, " ").trim();
}

function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const PAGE_LINK_MAP = {
    "index.html": { href: "index.html", label: "Anasayfa" },
    "nasilgiderim.html": { href: "nasilgiderim.html", label: "Nasıl Giderim?" },
    "nasılgiderim.html": { href: "nasilgiderim.html", label: "Nasıl Giderim?" },
    "termal-turizm.html": { href: "termal-turizm.html", label: "Termal Rotalar" },
    "hakkinda.html": { href: "hakkinda.html", label: "Hakkında" },
    "iletisim.html": { href: "iletisim.html", label: "İletişim" },
    "pamukkale.html": { href: "pamukkale.html", label: "Pamukkale Rehberi" },
    "laodikya.html": { href: "laodikya.html", label: "Laodikeia Antik Kenti" },
    "laodikeia.html": { href: "laodikya.html", label: "Laodikeia Antik Kenti" },
    "tripolis.html": { href: "tripolis.html", label: "Tripolis Antik Kenti" },
    "akhan-kervansarayi.html": { href: "akhan-kervansarayi.html", label: "Akhan Kervansarayı" },
    "hierapolis-muzesi.html": { href: "hierapolis-muzesi.html", label: "Hierapolis Müzesi" },
    "tabae-antik-kenti.html": { href: "tabae-antik-kenti.html", label: "Tabae Antik Kenti" },
    "isikli-golu.html": { href: "isikli-golu.html", label: "Işıklı Gölü Nilüfer" },
    "honaz-dagi.html": { href: "honaz-dagi.html", label: "Honaz Dağı Milli Parkı" },
    "incegiz-kanyonu.html": { href: "incegiz-kanyonu.html", label: "İncegiz Kanyonu" },
    "teleferik.html": { href: "teleferik.html", label: "Teleferik & Bağbaşı" },
    "camlik.html": { href: "camlik.html", label: "Çamlık Parkı" },
    "seyirtepesi.html": { href: "seyirtepesi.html", label: "Seyir Tepesi" },
    "kaleici.html": { href: "kaleici.html", label: "Kaleiçi Çarşısı" },
    "atatürk.html": { href: "atatürk.html", label: "Atatürk Müzesi" },
    "ataturk.html": { href: "atatürk.html", label: "Atatürk Müzesi" },
    "kentmuzesi.html": { href: "kentmuzesi.html", label: "Kent Müzesi" },
    "babadaglı.html": { href: "babadaglı.html", label: "Babadağlılar Çarşısı" },
    "babadagli.html": { href: "babadaglı.html", label: "Babadağlılar Çarşısı" },
    "denizli-horozcam-heykeli.html": { href: "denizli-horozcam-heykeli.html", label: "Cam Horoz Heykeli" },
    "kaklikmagrası.html": { href: "kaklikmagrası.html", label: "Kaklık Mağarası" },
    "kaklikmagrasi.html": { href: "kaklikmagrası.html", label: "Kaklık Mağarası" },
    "keleglan-magrasi.html": { href: "keleglan-magrasi.html", label: "Keloğlan Mağarası" },
    "keloglan-magrasi.html": { href: "keleglan-magrasi.html", label: "Keloğlan Mağarası" },
    "acipayamkanyonu.html": { href: "acipayamkanyonu.html", label: "Acıpayam Kanyonu" },
    "suleymanligolu.html": { href: "suleymanligolu.html", label: "Süleymanlı Yayla Gölü" },
    "gunayselalesi.html": { href: "gunayselalesi.html", label: "Güney Şelalesi" },
    "sakizciler-selalesi.html": { href: "sakizciler-selalesi.html", label: "Sakızcılar Şelalesi" },
    "topuklu-yaylasi.html": { href: "topuklu-yaylasi.html", label: "Topuklu Yaylası" },
    "kartal-golu.html": { href: "kartal-golu.html", label: "Kartal Gölü" },
    "karahayit-kirmizisu.html": { href: "karahayit-kirmizisu.html", label: "Karahayıt Kırmızı Su" },
    "colossae-antik-kenti.html": { href: "colossae-antik-kenti.html", label: "Colossae Antik Kenti" },
    "cardak-kervansarayi.html": { href: "cardak-kervansarayi.html", label: "Çardak Kervansarayı" },
    "buldan-tarihi-evleri.html": { href: "buldan-tarihi-evleri.html", label: "Buldan Tarihi Konağı" },
    "hierapolis-antik-havuz.html": { href: "hierapolis-antik-havuz.html", label: "Hierapolis Antik Havuz" },
    "hierapolis-martyrium.html": { href: "hierapolis-martyrium.html", label: "Aziz Philippus Martyriumu" },
    "beycesultan-hoyugu.html": { href: "beycesultan-hoyugu.html", label: "Beycesultan Höyüğü" },
    "hancalar-koprusu.html": { href: "hancalar-koprusu.html", label: "Tarihi Hancalar Köprüsü" },
    "husameddin-gazi-turbesi.html": { href: "husameddin-gazi-turbesi.html", label: "Hüsameddin Gazi Türbesi" },
    "yazir-camii.html": { href: "yazir-camii.html", label: "Tarihi Yazır Camii" },
    "acigol-kus-cenneti.html": { href: "acigol-kus-cenneti.html", label: "Acıgöl Doğa Alanı" },
    "pamukkale-balon-parasut.html": { href: "pamukkale-balon-parasut.html", label: "Pamukkale Balon Rotası" }
};

function formatGeminiReply(text) {
    let safe = escapeHtml(text);
    const linkTokens = [];
    const makeLink = (href, label, isExternal = false) => {
        const idx = linkTokens.length;
        const attrs = isExternal ? " target='_blank' rel='noopener noreferrer'" : "";
        const arrow = isExternal ? "↗" : "→";
        linkTokens.push(`<a href='${href}' class='qa-link'${attrs}>${label}\u00A0${arrow}</a>`);
        return `@@LINK_${idx}@@`;
    };

    // 1) Markdown [Etiket](dosya.html) ve güvenli [Etiket](https://...) biçimlerini yer tutucuya çevir
    safe = safe.replace(
        /\[([^\]]+)\]\((`?[a-z0-9ğüşöçıİ\-]+\.html`?)\)/gi,
        function (_, customLabel, rawFile) {
            const cleanFile = rawFile.replace(/`/g, "").toLowerCase();
            const entry = PAGE_LINK_MAP[cleanFile];
            const href = entry ? entry.href : rawFile.replace(/`/g, "");
            return makeLink(href, customLabel, false);
        }
    );
    safe = safe.replace(
        /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/gi,
        function (_, customLabel, url) {
            return makeLink(url, customLabel, true);
        }
    );
    // 2) Satır başı Markdown madde işaretlerini (* veya -) temiz nokta (•) yap
    safe = safe.replace(/^[ \t]*[\*\-][ \t]+/gm, "• ");
    // 3) **kalın** ve *italik* metinleri güvenli HTML yap
    safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
    // 4) Kalan ham .html dosya adlarını (varsa etrafındaki ` işaretleriyle) okunaklı Türkçe rota linkine çevir
    safe = safe.replace(
        /`?([a-z0-9ğüşöçıİ\-]+\.html)`?/gi,
        function (match, rawFile) {
            const key = rawFile.toLowerCase();
            const entry = PAGE_LINK_MAP[key];
            if (!entry) return match;
            return makeLink(entry.href, entry.label);
        }
    );
    // 5) Kalan tekil backtick işaretlerini temizle ve satır sonlarını <br> yap
    safe = safe.replace(/`([^`\n]+)`/g, "$1");
    safe = safe.replace(/\n/g, "<br>");
    // 6) Link yer tutucularını geri koy (href içine tekrar eşleşme olmasın)
    safe = safe.replace(/@@LINK_(\d+)@@/g, (_, idx) => linkTokens[Number(idx)] || "");
    return safe;
}

const ROUTE_TEXT_ALIASES = [
    ["hierapolis antik havuz", "hierapolis-antik-havuz.html"],
    ["kleopatra havuzu", "hierapolis-antik-havuz.html"],
    ["antik havuz", "hierapolis-antik-havuz.html"],
    ["aziz philippus", "hierapolis-martyrium.html"],
    ["martyrium", "hierapolis-martyrium.html"],
    ["hierapolis muzesi", "hierapolis-muzesi.html"],
    ["hierapolis arkeoloji muzesi", "hierapolis-muzesi.html"],
    ["pamukkale balon", "pamukkale-balon-parasut.html"],
    ["sicak hava balonu", "pamukkale-balon-parasut.html"],
    ["yamac parasutu", "pamukkale-balon-parasut.html"],
    ["dinamit tepesi", "pamukkale-balon-parasut.html"],
    ["pamukkale", "pamukkale.html"],
    ["travertenler", "pamukkale.html"],
    ["laodikeia", "laodikya.html"],
    ["laodikya", "laodikya.html"],
    ["tripolis", "tripolis.html"],
    ["akhan kervansarayi", "akhan-kervansarayi.html"],
    ["akhan", "akhan-kervansarayi.html"],
    ["tabae", "tabae-antik-kenti.html"],
    ["kale i tavas", "tabae-antik-kenti.html"],
    ["colossae", "colossae-antik-kenti.html"],
    ["kolossai", "colossae-antik-kenti.html"],
    ["cardak kervansarayi", "cardak-kervansarayi.html"],
    ["hanabad", "cardak-kervansarayi.html"],
    ["beycesultan", "beycesultan-hoyugu.html"],
    ["hancalar koprusu", "hancalar-koprusu.html"],
    ["husameddin gazi", "husameddin-gazi-turbesi.html"],
    ["teleferik", "teleferik.html"],
    ["bagbasi yaylasi", "teleferik.html"],
    ["kaleici carsisi", "kaleici.html"],
    ["kaleici", "kaleici.html"],
    ["camlik parki", "camlik.html"],
    ["seyir tepesi", "seyirtepesi.html"],
    ["ataturk ve etnografya", "atatürk.html"],
    ["ataturk muzesi", "atatürk.html"],
    ["kent muzesi", "kentmuzesi.html"],
    ["babadaglilar", "babadaglı.html"],
    ["cam horoz heykeli", "denizli-horozcam-heykeli.html"],
    ["buldan tarihi", "buldan-tarihi-evleri.html"],
    ["buldan bezi", "buldan-tarihi-evleri.html"],
    ["yazir camii", "yazir-camii.html"],
    ["kaklik magrasi", "kaklikmagrası.html"],
    ["keloglan magrasi", "keleglan-magrasi.html"],
    ["acipayam kanyonu", "acipayamkanyonu.html"],
    ["suleymanli yayla golu", "suleymanligolu.html"],
    ["guney selalesi", "gunayselalesi.html"],
    ["sakizciler", "sakizciler-selalesi.html"],
    ["aglayan kaya", "sakizciler-selalesi.html"],
    ["topuklu yaylasi", "topuklu-yaylasi.html"],
    ["kartal golu", "kartal-golu.html"],
    ["isikli golu", "isikli-golu.html"],
    ["honaz dagi", "honaz-dagi.html"],
    ["incegiz kanyonu", "incegiz-kanyonu.html"],
    ["arapapisti", "incegiz-kanyonu.html"],
    ["acigol", "acigol-kus-cenneti.html"],
    ["karahayit", "karahayit-kirmizisu.html"],
    ["kirmizi su", "karahayit-kirmizisu.html"]
];

function isSelectableRouteFile(file) {
    if (!file) return false;
    const hubs = new Set(["index.html", "nasilgiderim.html", "termal-turizm.html", "hakkinda.html", "iletisim.html"]);
    if (hubs.has(file)) return false;
    const routesMap = window.BERABER_GEZELIM_INTEL?.routes;
    return routesMap ? Boolean(routesMap[file]) : Boolean(PAGE_LINK_MAP[file]);
}

function extractRoutesFromMessage(htmlContent, rawReplyText) {
    const intel = window.BERABER_GEZELIM_INTEL;
    const seen = new Set();
    const ordered = [];
    const addCandidate = (rawHref) => {
        if (!rawHref) return;
        let clean = rawHref.split("?")[0].split("#")[0].toLowerCase();
        const mapped = PAGE_LINK_MAP[clean]?.href || intel?.shareSlugToFile?.(clean) || clean;
        if (isSelectableRouteFile(mapped) && !seen.has(mapped)) {
            seen.add(mapped);
            ordered.push(mapped);
        }
    };

    const hrefRegex = /href=['"]([a-z0-9ğüşöçıİ\-]+\.html)['"]/gi;
    let m;
    while ((m = hrefRegex.exec(htmlContent || "")) !== null) {
        addCandidate(m[1]);
    }

    const plain = normalizeKey((rawReplyText || htmlContent || "").replace(/<[^>]+>/g, " "))
        .replace(/pamukkale universitesi/g, " ")
        .replace(/pamukkale ilcesi/g, " ");
    const textMatches = [];
    for (const [alias, targetFile] of ROUTE_TEXT_ALIASES) {
        const idx = plain.indexOf(alias);
        if (idx !== -1 && isSelectableRouteFile(targetFile)) {
            textMatches.push({ idx, file: targetFile });
        }
    }
    textMatches.sort((a, b) => a.idx - b.idx);
    for (const item of textMatches) {
        if (!seen.has(item.file)) {
            seen.add(item.file);
            ordered.push(item.file);
        }
    }
    return ordered;
}

function buildAiRouteActionBar(routes) {
    if (!routes || !routes.length) return "";
    const encoded = routes.join(",");
    const addLabel = routes.length === 1 ? "+ Rotama Ekle" : `+ ${routes.length} Durağı Rotama Ekle`;
    const replaceBtn =
        routes.length >= 2
            ? `<button type="button" class="gr-ai-trip-btn is-secondary" data-ai-trip-action="replace" data-ai-routes="${encoded}" title="Mevcut Rotam listesini bu öneriyle değiştir">Yeni Plan Yap</button>`
            : "";
    return `
        <div class="gr-ai-route-actions">
            <span class="gr-ai-route-actions-head">AI ROTA ÖNERİSİ · ${routes.length} DURAK</span>
            <div class="gr-ai-route-btn-row">
                <button type="button" class="gr-ai-trip-btn is-primary" data-ai-trip-action="add" data-ai-routes="${encoded}">${addLabel}</button>
                ${replaceBtn}
                <button type="button" class="gr-ai-trip-btn is-secondary" data-ai-trip-action="share" data-ai-routes="${encoded}"><i class="fa-solid fa-link" aria-hidden="true"></i> Linki Paylaş</button>
            </div>
        </div>
    `;
}

function loadChatSession() {
    try {
        const raw = sessionStorage.getItem(CHAT_SESSION_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return null;
        return {
            interactionId: typeof parsed.interactionId === "string" ? parsed.interactionId : null,
            open: Boolean(parsed.open),
            location: parsed.location && typeof parsed.location === "object" ? parsed.location : null,
            history: Array.isArray(parsed.history) ? parsed.history.slice(-24) : []
        };
    } catch {
        return null;
    }
}

function saveChatSession(openOverride = null) {
    try {
        const popup = document.getElementById("chatbot-popup");
        const isOpen = openOverride !== null ? Boolean(openOverride) : Boolean(popup?.classList.contains("is-open"));
        sessionStorage.setItem(
            CHAT_SESSION_KEY,
            JSON.stringify({
                interactionId: previousInteractionId,
                open: isOpen,
                location: activeUserLocation,
                history: chatHistory.slice(-24)
            })
        );
    } catch {}
}

function clearChatSession() {
    chatHistory = [];
    previousInteractionId = null;
    try {
        sessionStorage.removeItem(CHAT_SESSION_KEY);
    } catch {}
}

function appendUserMessageToChatbox(chatbox, rawText, { persist = true } = {}) {
    const userMsgEl = document.createElement("div");
    userMsgEl.className = "message user-message";
    userMsgEl.innerHTML = escapeHtml(rawText);
    chatbox.appendChild(userMsgEl);
    chatbox.scrollTop = chatbox.scrollHeight;
    if (persist) {
        chatHistory.push({ role: "user", text: rawText });
        saveChatSession();
    }
}

function appendBotReplyToChatbox(chatbox, htmlContent, rawReplyText, { persist = true } = {}) {
    const routes = extractRoutesFromMessage(htmlContent, rawReplyText);
    const msgEl = document.createElement("div");
    msgEl.className = "message bot-message";
    msgEl.innerHTML = htmlContent + buildAiRouteActionBar(routes);
    chatbox.appendChild(msgEl);
    chatbox.scrollTop = chatbox.scrollHeight;
    if (persist) {
        chatHistory.push({ role: "bot", html: htmlContent, raw: rawReplyText || htmlContent });
        saveChatSession();
    }
}

function getLocalFallbackAnswer(rawQuestion) {
    const normQ = normalizeKey(rawQuestion);
    const sortedEntries = Object.entries(qaPairs)
        .filter(([k]) => k !== "default")
        .sort((a, b) => b[0].length - a[0].length);
    for (const [keyword, response] of sortedEntries) {
        const nk = normalizeKey(keyword);
        if (nk && normQ.includes(nk)) {
            return response;
        }
    }
    return qaPairs.default;
}

async function queryGeminiProxy(rawQuestion) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    try {
        const payload = {
            message: rawQuestion,
            previous_interaction_id: previousInteractionId,
        };
        if (activeUserLocation) {
            payload.user_location = activeUserLocation;
        }
        const res = await fetch(CHAT_API_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            signal: controller.signal,
        });
        clearTimeout(timer);
        if (!res.ok) return null;
        const data = await res.json();
        if (data?.interaction_id) {
            previousInteractionId = data.interaction_id;
        }
        return typeof data?.reply === "string" && data.reply.trim() ? data.reply.trim() : null;
    } catch {
        clearTimeout(timer);
        return null;
    }
}

const QUICK_PROMPTS = [
    { label: "1 Günlük Romantik Rota", text: "Denizli'de 1 günlük romantik gezi rotası öner, ulaşım hatlarını da ekle." },
    { label: "Pamukkale Ulaşım", text: "Pamukkale ve Karahayıt'a merkezden hangi otobüs veya minibüsle giderim?" },
    { label: "Termal Rotalar", text: "Denizli'de termal ve şifalı su rotalarını karşılaştırır mısın?" },
    { label: "Ne Yenir?", text: "Denizli'de mutlaka denenmesi gereken yöresel yemekler ve nerede yenir?" }
];

const WELCOME_MESSAGE_HTML =
    "Merhaba! Ben <strong>Denizli'yi Geziyoruz</strong>'un yapay zeka rehberiyim. Sana özel günlük rota planlayabilirim — beğendiğin öneriyi tek tıkla <strong>Rotam</strong>'a ekleyip linkle arkadaşlarınla paylaşabilirsin!";

const SPARKLE_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3z"/><path d="M19 3v3"/><path d="M20.5 4.5h-3"/><path d="M5 17v2.5"/><path d="M6.25 18.25H3.75"/></svg>`;
const CLOSE_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>`;
const RESET_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`;
const SEND_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16" aria-hidden="true"><path d="M5 12h14"/><path d="M13 5l7 7-7 7"/></svg>`;
const LOC_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="16" height="16" aria-hidden="true"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>`;

function resolveDenizliLocationMeta(lat, lng) {
    const intel = window.BERABER_GEZELIM_INTEL;
    if (intel && typeof intel.findNearestHub === "function") {
        const res = intel.findNearestHub(lat, lng);
        const outside = res.hubDistKm > 45;
        return {
            lat: Number(lat.toFixed(5)),
            lng: Number(lng.toFixed(5)),
            area_label: outside ? "Denizli dışı" : `${res.hub.name} çevresi`,
            is_outside_denizli: outside,
            hub_distance_km: Number(res.hubDistKm.toFixed(1))
        };
    }
    return {
        lat: Number(lat.toFixed(5)),
        lng: Number(lng.toFixed(5)),
        area_label: `${lat.toFixed(3)}, ${lng.toFixed(3)}`,
        is_outside_denizli: false,
        hub_distance_km: 0
    };
}

function upgradeChatbotUI() {
    const legacyTrigger = document.getElementById("chatbot-trigger");
    const chatPopup = document.getElementById("chatbot-popup");
    const chatbox = document.getElementById("chatbox");
    const userInput = document.getElementById("userInput");
    if (!chatPopup || !chatbox) return;

    // 1) Eski <img> tetikleyiciyi modern mimari kapsül butona dönüştür
    let modernTrigger = document.getElementById("grAiTrigger");
    if (!modernTrigger) {
        modernTrigger = document.createElement("button");
        modernTrigger.type = "button";
        modernTrigger.id = "grAiTrigger";
        modernTrigger.className = "gr-ai-trigger";
        modernTrigger.setAttribute("aria-label", "Denizli Gezi Asistanı'nı aç");
        modernTrigger.setAttribute("aria-expanded", "false");
        modernTrigger.setAttribute("aria-controls", "chatbot-popup");
        modernTrigger.setAttribute("data-cursor", "ASİSTAN");
        modernTrigger.innerHTML = `
            <span class="gr-ai-trigger-dot" aria-hidden="true"></span>
            <span class="gr-ai-trigger-icon" id="grAiTriggerIcon">${SPARKLE_ICON_SVG}</span>
            <span>Gezi Asistanı</span>
            <span class="gr-ai-trigger-badge">AI</span>
        `;
        if (legacyTrigger) {
            legacyTrigger.classList.add("gr-ai-legacy-hidden");
            legacyTrigger.setAttribute("aria-hidden", "true");
            legacyTrigger.insertAdjacentElement("afterend", modernTrigger);
        } else {
            document.body.appendChild(modernTrigger);
        }
    }

    // 2) Başlığı editoryal concierge header'a yükselt
    const header = chatPopup.querySelector(".chatbot-header");
    if (header && !header.dataset.upgraded) {
        header.dataset.upgraded = "1";
        header.innerHTML = `
            <div class="gr-ai-header-brand">
                <span class="gr-ai-eyebrow"><span class="gr-ai-eyebrow-dot" aria-hidden="true"></span>DENİZLİ CONCIERGE · GEMINI AI</span>
                <h3>Gezi Asistanı</h3>
            </div>
            <div class="gr-ai-header-actions">
                <button type="button" class="gr-ai-icon-btn" id="reset-chatbot" title="Sohbeti sıfırla" aria-label="Sohbeti sıfırla">${RESET_ICON_SVG}</button>
                <button type="button" id="close-chatbot" title="Kapat" aria-label="Asistanı kapat">${CLOSE_ICON_SVG}</button>
            </div>
        `;
    }

    // 3) Hızlı soru önerileri şeridi ekle
    if (!chatPopup.querySelector(".gr-ai-suggestions")) {
        const bar = document.createElement("div");
        bar.className = "gr-ai-suggestions";
        bar.setAttribute("aria-label", "Hızlı rota soruları");
        QUICK_PROMPTS.forEach((item) => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "gr-ai-chip";
            chip.textContent = item.label;
            chip.addEventListener("click", () => {
                if (isSending || !userInput) return;
                userInput.value = item.text;
                sendMessage();
            });
            bar.appendChild(chip);
        });
        if (header) header.insertAdjacentElement("afterend", bar);
    }

    // 4) İlk karşılama mesajını güncelle
    const firstBot = chatbox.querySelector(".bot-message");
    if (firstBot && chatbox.children.length === 1) {
        firstBot.innerHTML = WELCOME_MESSAGE_HTML;
    }

    // 5) Input, GPS konum butonu & gönder butonunu keskin mimariye uyarla
    const inputWrap = chatPopup.querySelector(".chatbot-input-container");
    let locBar = chatPopup.querySelector(".gr-ai-loc-bar");
    if (!locBar && inputWrap) {
        locBar = document.createElement("div");
        locBar.className = "gr-ai-loc-bar";
        locBar.id = "grAiLocBar";
        locBar.innerHTML = `<span id="grAiLocText"></span><button type="button" class="gr-ai-loc-clear" id="grAiLocClear" title="Konumu kapat" aria-label="Konumu kapat">×</button>`;
        inputWrap.insertAdjacentElement("beforebegin", locBar);
    }

    let locBtn = chatPopup.querySelector("#grAiLocBtn");
    if (!locBtn && inputWrap && userInput) {
        locBtn = document.createElement("button");
        locBtn.type = "button";
        locBtn.id = "grAiLocBtn";
        locBtn.className = "gr-ai-loc-btn";
        locBtn.title = "Konumuma göre otobüs öner";
        locBtn.setAttribute("aria-label", "Konumumu paylaş");
        locBtn.innerHTML = LOC_ICON_SVG;
        inputWrap.insertBefore(locBtn, userInput);
    }

    const updateLocUI = (labelText, isActive) => {
        const txt = document.getElementById("grAiLocText");
        if (txt) txt.textContent = labelText || "";
        if (locBar) locBar.classList.toggle("is-visible", Boolean(labelText));
        if (locBtn) locBtn.classList.toggle("is-active", Boolean(isActive));
    };

    if (locBtn && !locBtn.dataset.bound) {
        locBtn.dataset.bound = "1";
        locBtn.addEventListener("click", () => {
            if (activeUserLocation) {
                activeUserLocation = null;
                updateLocUI("", false);
                saveChatSession();
                return;
            }
            if (!navigator.geolocation) {
                updateLocUI("Tarayıcı GPS konumunu desteklemiyor", false);
                return;
            }
            updateLocUI("GPS konumu alınıyor...", false);
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    activeUserLocation = resolveDenizliLocationMeta(pos.coords.latitude, pos.coords.longitude);
                    updateLocUI(`KONUM AKTİF: ${activeUserLocation.area_label}`, true);
                    saveChatSession();
                },
                () => {
                    activeUserLocation = null;
                    updateLocUI("Konum izni alınamadı — sorunda semtini yazabilirsin", false);
                    saveChatSession();
                },
                { enableHighAccuracy: false, timeout: 9000, maximumAge: 120000 }
            );
        });
    }

    const locClearBtn = document.getElementById("grAiLocClear");
    if (locClearBtn && !locClearBtn.dataset.bound) {
        locClearBtn.dataset.bound = "1";
        locClearBtn.addEventListener("click", () => {
            activeUserLocation = null;
            updateLocUI("", false);
            saveChatSession();
        });
    }

    if (userInput) {
        userInput.placeholder = "Rota, mekan veya otobüs sor...";
    }
    const sendBtn = chatPopup.querySelector(".send-button");
    if (sendBtn) {
        sendBtn.innerHTML = SEND_ICON_SVG;
    }

    if (!chatPopup.querySelector(".gr-ai-footnote")) {
        const foot = document.createElement("div");
        foot.className = "gr-ai-footnote";
        foot.textContent = "DENİZLİ'Yİ GEZİYORUZ · DENİZLİ AI REHBERİ";
        chatPopup.appendChild(foot);
    }

    // Inline display:none stilini kaldırıp sınıf bazlı animasyonlu aç/kapa yönet
    chatPopup.style.display = "";

    const setChatOpen = (open, { persist = true, skipFocus = false } = {}) => {
        chatPopup.classList.toggle("is-open", open);
        modernTrigger.classList.toggle("is-open", open);
        modernTrigger.setAttribute("aria-expanded", String(open));
        const iconSlot = document.getElementById("grAiTriggerIcon");
        if (iconSlot) iconSlot.innerHTML = open ? CLOSE_ICON_SVG : SPARKLE_ICON_SVG;
        if (persist) saveChatSession(open);
        if (open && userInput && !skipFocus) {
            setTimeout(() => userInput.focus(), 80);
        }
    };

    // Sayfa geçişlerinde AI sohbet geçmişini sessionStorage üzerinden koru
    const savedSession = loadChatSession();
    if (savedSession) {
        previousInteractionId = savedSession.interactionId;
        if (savedSession.location && savedSession.location.area_label) {
            activeUserLocation = savedSession.location;
            updateLocUI(`KONUM AKTİF: ${activeUserLocation.area_label}`, true);
        }
        if (savedSession.history.length > 0) {
            chatHistory = savedSession.history.slice();
            chatbox.innerHTML = `<div class="message bot-message">${WELCOME_MESSAGE_HTML}</div>`;
            chatHistory.forEach((item) => {
                if (item && item.role === "user" && typeof item.text === "string") {
                    appendUserMessageToChatbox(chatbox, item.text, { persist: false });
                } else if (item && item.role === "bot" && typeof item.html === "string") {
                    appendBotReplyToChatbox(chatbox, item.html, item.raw || item.html, { persist: false });
                }
            });
        }
        if (savedSession.open && window.innerWidth > 960) {
            setChatOpen(true, { persist: false, skipFocus: true });
        }
    }

    modernTrigger.addEventListener("click", () => {
        setChatOpen(!chatPopup.classList.contains("is-open"));
    });

    const closeBtn = document.getElementById("close-chatbot");
    if (closeBtn) {
        closeBtn.addEventListener("click", () => setChatOpen(false));
    }

    const resetBtn = document.getElementById("reset-chatbot");
    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            if (isSending) return;
            clearChatSession();
            chatbox.innerHTML = `<div class="message bot-message">${WELCOME_MESSAGE_HTML}</div>`;
            if (userInput) userInput.focus();
        });
    }

    if (!chatbox.dataset.aiTripBound) {
        chatbox.dataset.aiTripBound = "1";
        chatbox.addEventListener("click", (e) => {
            const btn = e.target.closest?.("[data-ai-trip-action]");
            if (!btn) return;
            const action = btn.getAttribute("data-ai-trip-action");
            const routes = (btn.getAttribute("data-ai-routes") || "").split(",").filter(Boolean);
            const intel = window.BERABER_GEZELIM_INTEL;
            if (!intel || !routes.length) return;

            if (action === "share") {
                intel.shareTripLink?.(routes, btn);
                return;
            }

            const replace = action === "replace";
            const notice = replace
                ? `Yapay Zeka önerisiyle ${routes.length} duraklık yeni plan oluşturuldu!`
                : `Yapay Zeka önerisinden ${routes.length} durak Rotam'a eklendi!`;
            intel.addRoutesToTrip?.(routes, { replace, openDrawer: true, notice });

            btn.classList.add("is-done");
            btn.textContent = replace ? "✓ Yeni Plan Oluşturuldu" : "✓ Rotama Eklendi";
            if (window.innerWidth <= 960) {
                setChatOpen(false);
            }
        });
    }

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && chatPopup.classList.contains("is-open")) {
            setChatOpen(false);
        }
    });
}

document.addEventListener("DOMContentLoaded", function () {
    upgradeChatbotUI();

    const userInput = document.getElementById("userInput");
    if (userInput) {
        userInput.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                sendMessage();
            }
        });
    }
});

async function sendMessage() {
    if (isSending) return;
    const userInput = document.getElementById("userInput");
    const chatbox = document.getElementById("chatbox");
    const sendBtn = document.querySelector("#chatbot-popup .send-button");
    if (!userInput || !chatbox) return;

    const raw = (userInput.value || "").trim();
    if (!raw) return;

    isSending = true;
    if (sendBtn) sendBtn.disabled = true;

    appendUserMessageToChatbox(chatbox, raw);
    userInput.value = "";

    const typingEl = document.createElement("div");
    typingEl.className = "typing-indicator";
    typingEl.id = "typingIndicator";
    typingEl.innerHTML = "<span></span><span></span><span></span>";
    chatbox.appendChild(typingEl);
    chatbox.scrollTop = chatbox.scrollHeight;

    try {
        // Önce canlı Gemini API (/api/chat) dene; yoksa/çevrimdışıysa yerel Denizli veritabanına düş
        const aiReply = await queryGeminiProxy(raw);
        document.getElementById("typingIndicator")?.remove();

        const htmlContent = aiReply ? formatGeminiReply(aiReply) : getLocalFallbackAnswer(raw);
        appendBotReplyToChatbox(chatbox, htmlContent, aiReply || htmlContent);
    } finally {
        isSending = false;
        if (sendBtn) sendBtn.disabled = false;
    }
}
