// js/ai-chatbot.js — Beraber Gezelim Gezi Asistanı (v3 — Gerçek Gemini API + Otomatik Yerel Fallback)

const CHAT_API_ENDPOINT = "/api/chat";
let previousInteractionId = null;
let isSending = false;

const qaPairs = {
    "merhaba": "Merhaba! Beraber Gezelim'e hoş geldiniz. Denizli rotaları, otobüs hatları (230, 130, 250, 110...) veya termal duraklar hakkında soru sorabilirsiniz.",
    "selam": "Selam! Pamukkale, Teleferik, Çamlık, Karahayıt veya toplu taşıma saatleri hakkında yardımcı olabilirim.",
    "nasılsın": "İyiyim, teşekkürler! Hangi Denizli durağına nasıl gideceğinizi sorabilirsiniz.",
    "nasıl giderim": "23 doğrulanmış Denizli rotası, gerçek belediye otobüs numaraları ve Google Haritalar bağlantıları için <a href='nasilgiderim.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Nasıl Giderim?</a> sayfasına geçebilirsiniz.",
    "otobüs": "Denizli'de öne çıkan hatlar: Pamukkale için <strong>230</strong> ve <strong>Otogar Peron 76</strong>; Teleferik için <strong>130 &amp; 131</strong>; Çamlık için <strong>120, 250, 300, 350</strong>; Bayramyeri &amp; Kaleiçi için <strong>110, 120, 140, 460</strong>. Tüm liste <a href='nasilgiderim.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Nasıl Giderim?</a> sayfasında.",
    "pamukkale otobüs": "Pamukkale'ye <strong>230 numaralı belediye otobüsü</strong> veya Denizli Otogarı alt kat <strong>Peron 76</strong> minibüsleriyle (07:00–23:30, 15–20 dk arayla) ulaşabilirsiniz. Detaylar: <a href='pamukkale.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Pamukkale Rotası</a>.",
    "pamukkale": "Pamukkale travertenleri ve Hierapolis'e <strong>230 numaralı otobüs</strong> veya <strong>Otogar Peron 76</strong> minibüsleriyle 25–30 dakikada gidilir. Detaylı rehber için <a href='pamukkale.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Pamukkale sayfasına</a> bakın.",
    "hierapolis": "Hierapolis Antik Kenti ve 36°C Antik Havuz, Pamukkale travertenleriyle aynı platodadır. Detaylar için <a href='pamukkale.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Pamukkale</a> veya <a href='termal-turizm.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Termal Rotalar</a> sayfasına göz atın.",
    "termal": "Pamukkale Antik Havuz (36°C), Karahayıt Kırmızı Su (58°C), Kaklık Mağarası ve Vakıflar Hamamı rehberi için <a href='termal-turizm.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Termal Rotalar</a> sayfasını inceleyin.",
    "karahayıt": "Karahayıt Kırmızı Su, Pamukkale'nin 5 km kuzeyindedir. Otogar <strong>Peron 76</strong> Pamukkale–Karahayıt minibüsleriyle direkt ulaşabilirsiniz. Detaylar: <a href='termal-turizm.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Termal Rotalar</a>.",
    "teleferik": "Denizli Teleferik ve Bağbaşı Yaylası'na <strong>130</strong> ve <strong>131</strong> numaralı belediye otobüsleriyle doğrudan <em>Teleferik (1388)</em> durağına gidebilirsiniz. Detaylar: <a href='teleferik.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Teleferik Rehberi</a>.",
    "bağbaşı": "1400 metre rakımlı Bağbaşı Yaylası'na <strong>130 / 131</strong> otobüsleriyle teleferik alt istasyonuna gidip teleferikle çıkabilirsiniz. Detaylar: <a href='teleferik.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Teleferik &amp; Bağbaşı</a>.",
    "çamlık": "Çamlık Parkı'na <strong>120, 250, 300</strong> ve <strong>350</strong> numaralı belediye otobüsleriyle yaklaşık 15 dakikada ulaşabilirsiniz. Detaylar: <a href='camlik.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Çamlık Parkı</a>.",
    "seyir tepesi": "Seyir Tepesi Şehir Ormanı'na <strong>120, 122, 130, 190</strong> hatları ve Kınıklı/PAÜ minibüsleriyle ulaşabilirsiniz. Detaylar: <a href='seyirtepesi.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Seyir Tepesi</a>.",
    "kaleiçi": "Tarihi Kaleiçi Çarşısı'na <strong>110, 120, 140</strong> ve <strong>460</strong> hatlarıyla Bayramyeri durağında inerek 2 dakikada yürüyebilirsiniz. Detaylar: <a href='kaleici.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Kaleiçi</a>.",
    "bayramyeri": "Bayramyeri Meydanı'na <strong>110, 210, 240, 460, 470</strong> otobüsleri direkt gider. Detaylar: <a href='bayramyeri.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Bayramyeri</a>.",
    "kent müzesi": "Denizli Kent Müzesi'ne <strong>130, 140, 190, 300</strong> hatlarıyla Delikliçınar çevresinden 5 dakikada yürüyebilirsiniz. Detaylar: <a href='kentmuzesi.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Kent Müzesi</a>.",
    "horoz": "Delikliçınar Meydanı'ndaki Cam Horoz Heykeli'ne <strong>130, 140, 190, 300, 380</strong> hatlarının tamamı doğrudan gider. Detaylar: <a href='denizli-horozcam-heykeli.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Cam Horoz Heykeli</a>.",
    "kaklık": "Kaklık Mağarası'na Denizli Otogarı'ndan <strong>Honaz / Kaklık</strong> minibüsleriyle Kaklık merkezine gidip 3 km kısa taksiyle ulaşabilirsiniz. Detaylar: <a href='kaklikmagrası.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Kaklık Mağarası</a>.",
    "keloğlan": "Keloğlan Mağarası için Denizli Otogarı'ndan <strong>Acıpayam</strong>, ardından <strong>Dodurgalar</strong> minibüslerine binebilirsiniz. Detaylar: <a href='keleglan-magrasi.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Keloğlan Mağarası</a>.",
    "acıpayam": "Acıpayam Kanyonu'na Otogar'dan Acıpayam minibüsü + ilçe merkezinden taksi veya özel araçla gidilir. Detaylar: <a href='acipayamkanyonu.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Acıpayam Kanyonu</a>.",
    "kartal gölü": "1903m rakımlı Kartal Gölü için Beyağaç'a minibüsle gidilse de son etap bozuk dağ yolu olduğundan <strong>4x4 arazi aracı</strong> gerekir. Detaylar: <a href='kartal-golu.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Kartal Gölü</a>.",
    "yemek": "Denizli'de mutlaka tadılması gerekenler: Kaleiçi'nde <strong>Denizli Kebabı</strong>, yazın <strong>Honaz Kirazı</strong>, <strong>Tavas Baklavası</strong> ve <strong>Çameli Fasulyesi</strong>.",
    "kebap": "Meşhur Denizli Kebabı sakız odunu fırınında pişer; Bayramyeri ve Kaleiçi çevresindeki tarihi kebapçılarda tadabilirsiniz.",
    "otogar": "Denizli Otogarı alt katındaki (bodrum kat) ilçe peronlarından Pamukkale (Peron 76), Kaklık, Acıpayam, Buldan, Çal, Güney ve Beyağaç minibüsleri kalkar.",
    "havaalanı": "Denizli Çardak Havalimanı (DNZ) şehir merkezine servisle yaklaşık 40–45 dakika mesafededir.",
    "ulaşım": "Şehir içi otobüslerde Denizli Kart veya temassız kart geçerlidir. Tüm 23 rota ve Google Haritalar linkleri için <a href='nasilgiderim.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Nasıl Giderim?</a> sayfasına bakın.",
    "iletişim": "Rota önerisi veya sorularınız için <a href='iletisim.html' class='qa-link' style='color:#dfc391;font-weight:600;'>İletişim</a> sayfasındaki mesaj formunu veya e-posta adresimizi kullanabilirsiniz.",
    "hakkında": "Proje hikâyesi ve vizyonumuz için <a href='hakkinda.html' class='qa-link' style='color:#dfc391;font-weight:600;'>Hakkında</a> sayfasını ziyaret edebilirsiniz.",
    "denizli": "Denizli; Pamukkale travertenleri, antik kentleri, termal kaynakları, kanyonları ve tekstil mirasıyla Ege'nin en zengin keşif şehirlerindendir.",
    "default": "Bunu tam anlayamadım. 'pamukkale', 'teleferik', 'otobüs', 'termal', 'çamlık', 'kaleiçi' veya 'kaklık' gibi kısa kelimelerle sorabilirsiniz."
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

function formatGeminiReply(text) {
    let safe = escapeHtml(text);
    // Satır başı Markdown madde işaretlerini (* veya -) temiz nokta (•) yap
    safe = safe.replace(/^[ \t]*[\*\-][ \t]+/gm, "• ");
    // **kalın** ve *italik* metinleri güvenli HTML yap
    safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
    // Yerel .html sayfa adlarını tıklanabilir link yap
    safe = safe.replace(
        /\b([a-z0-9ğüşöçı\-]+\.html)\b/gi,
        "<a href='$1' class='qa-link' style='color:#dfc391;font-weight:600;text-decoration:underline;'>$1</a>"
    );
    // Satır sonlarını <br> yap
    safe = safe.replace(/\n/g, "<br>");
    return safe;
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
        const res = await fetch(CHAT_API_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: rawQuestion,
                previous_interaction_id: previousInteractionId,
            }),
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

document.addEventListener("DOMContentLoaded", function () {
    const chatTrigger = document.getElementById("chatbot-trigger");
    const chatPopup = document.getElementById("chatbot-popup");
    const closeChat = document.getElementById("close-chatbot");
    const userInput = document.getElementById("userInput");

    if (chatTrigger && chatPopup && closeChat) {
        chatTrigger.addEventListener("click", function () {
            const isOpen = chatPopup.style.display === "flex";
            chatPopup.style.display = isOpen ? "none" : "flex";
            if (!isOpen && userInput) userInput.focus();
        });

        closeChat.addEventListener("click", function () {
            chatPopup.style.display = "none";
        });
    }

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
    if (!userInput || !chatbox) return;

    const raw = (userInput.value || "").trim();
    if (!raw) return;

    isSending = true;
    chatbox.innerHTML += `<div class="message user-message">${escapeHtml(raw)}</div>`;
    userInput.value = "";
    chatbox.innerHTML += `<div class="typing-indicator" id="typingIndicator"><span></span><span></span><span></span></div>`;
    chatbox.scrollTop = chatbox.scrollHeight;

    try {
        // Önce canlı Gemini API (/api/chat) dene; yoksa/çevrimdışıysa yerel Denizli veritabanına düş
        const aiReply = await queryGeminiProxy(raw);
        document.getElementById("typingIndicator")?.remove();

        const htmlContent = aiReply ? formatGeminiReply(aiReply) : getLocalFallbackAnswer(raw);
        chatbox.innerHTML += `<div class="message bot-message">${htmlContent}</div>`;
        chatbox.scrollTop = chatbox.scrollHeight;
    } finally {
        isSending = false;
    }
}
