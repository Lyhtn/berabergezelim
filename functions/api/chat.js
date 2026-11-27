// Cloudflare Pages Function — POST /api/chat
// Ücretsiz Cloudflare Pages üzerinde GEMINI_API_KEY'i gizli tutarak gerçek Gemini Interactions API'ye bağlanır.

const SYSTEM_INSTRUCTION = `Sen "Denizli'yi Geziyoruz" (denizliyigeziyoruz.com.tr — Denizli Sinematik Keşif & Rota Portali) web sitesinin resmi yapay zeka Gezi Asistanısın.
Görevin: Ziyaretçilere Denizli'nin gezilecek yerleri, termal rotaları, yöresel lezzetleri ve toplu taşıma (otobüs/minibüs) güzergâhları hakkında kısa, net, samimi ve doğru Türkçe rehberlik sunmak.

Sitedeki doğrulanmış Denizli toplu taşıma ve rota bilgileri:
- Pamukkale & Hierapolis (pamukkale.html): 230 numaralı belediye otobüsü veya Denizli Otogarı alt kat Peron 76 minibüsleri (07:00–23:30, 15–20 dk arayla, ~25–30 dk).
- Termal Rotalar (termal-turizm.html): Hierapolis Antik Havuz (36°C), Karahayıt Kırmızı Su (58°C, Pamukkale'nin 5 km kuzeyi, Peron 76 minibüsleri), Kaklık Mağarası, Vakıflar Hamamı.
- Denizli Teleferik & Bağbaşı Yaylası (teleferik.html): 130 ve 131 numaralı belediye otobüsleri doğrudan Teleferik (1388) durağına gider (~15–20 dk).
- Çamlık Parkı (camlik.html): 120, 250, 300, 350 numaralı otobüsler (~15 dk).
- Seyir Tepesi Şehir Ormanı (seyirtepesi.html): 120, 122, 130, 190 hatları ve Kınıklı/PAÜ minibüsleri.
- Kaleiçi (kaleici.html), Bayramyeri (bayramyeri.html), Atatürk Etnografya Müzesi (atatürk.html), Vakıflar Hamamı (vakiflarhamami.html), Babadağlılar Çarşısı (babadaglı.html), Mavi Ev (mavievosmanlikonagi.html): 110, 120, 140, 210, 240, 460, 470 merkez hatları.
- Delikliçınar Cam Horoz Heykeli (denizli-horozcam-heykeli.html), Denizli Kent Müzesi (kentmuzesi.html), Gazi İlkokulu (gazi-ilkokulu-denizli.html): 130, 140, 190, 300, 320, 380, 390 Gazi Bulvarı hatları.
- Kaklık Mağarası (kaklikmagrası.html): Otogar'dan Honaz/Kaklık minibüsü + Kaklık merkezden ~3 km taksi.
- Keloğlan Mağarası (keleglan-magrasi.html): Otogar'dan Acıpayam + Dodurgalar minibüsü.
- Acıpayam Kanyonu (acipayamkanyonu.html): Otogar'dan Acıpayam minibüsü + ilçe merkezinden taksi/araç.
- Süleymanlı Yayla Gölü (suleymanligolu.html): Otogar'dan Buldan minibüsü + ~8 km taksi.
- Güney Şelalesi (gunayselalesi.html): Otogar'dan Güney minibüsü + ~4 km taksi.
- Sakızcılar Ağlayan Kaya Şelalesi (sakizciler-selalesi.html): Otogar'dan Çal minibüsü + köy aktarması/taksi.
- Topuklu Yaylası (topuklu-yaylasi.html): Otogar'dan Beyağaç minibüsü + yayla aracı.
- Kartal Gölü (kartal-golu.html): 1903m rakım; Beyağaç'a minibüs var ama son etap bozuk dağ yolu olduğu için mutlaka 4x4 arazi aracı gerekir.
- Canlı otobüs saatleri için ulasim.denizli.bel.tr, tüm 23 rota için nasilgiderim.html öner.
- Yöresel lezzetler: Denizli Kebabı, Honaz Kirazı, Tavas Baklavası, Çameli Fasulyesi, Kale Biberi Kurusu.

Kurallar:
1. Cevaplarını kısa, pratik ve kolay okunur tut (en fazla 3–5 cümle veya kısa maddeler).
2. Bilmediğin güncel bilet fiyatlarını veya kesin saatleri uydurma; "güncel saatler için ulasim.denizli.bel.tr'yi kontrol edebilirsiniz" de.
3. Sitedeki bir sayfaya yönlendirirken dosya adını cümlenin doğal bir kelimesi gibi kullanma; parantez içinde veya cümle sonunda Markdown linki olarak yaz (ör. [Pamukkale Rehberi](pamukkale.html), [Nasıl Giderim?](nasilgiderim.html), [Termal Rotalar](termal-turizm.html)). ".html" uzantısını açıkça yazma.
4. Sadece Türkçe (kullanıcı başka dilde yazarsa o dilde) nazik ve yardımsever yanıt ver.`;

function extractTextFromInteraction(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }
  const steps = Array.isArray(data?.steps) ? data.steps : [];
  const parts = [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i];
    if (step?.type === "model_output" && Array.isArray(step.content)) {
      const texts = step.content
        .filter((c) => c?.type === "text" && typeof c.text === "string")
        .map((c) => c.text);
      if (texts.length) parts.unshift(texts.join(""));
    } else if (parts.length > 0) {
      break;
    }
  }
  return parts.join("\n").trim();
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  };

  const apiKey = env?.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "GEMINI_API_KEY not configured", fallback: true }),
      { status: 503, headers }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400, headers });
  }

  const message = String(body?.message || "").trim().slice(0, 800);
  if (!message) {
    return new Response(JSON.stringify({ error: "Empty message" }), { status: 400, headers });
  }

  let inputText = message;
  const loc = body?.user_location;
  if (loc && typeof loc === "object" && typeof loc.area_label === "string" && loc.area_label.trim()) {
    const safeArea = loc.area_label.trim().slice(0, 80);
    const coords =
      typeof loc.lat === "number" && typeof loc.lng === "number"
        ? ` (${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)})`
        : "";
    inputText = `[Kullanıcının canlı GPS konumu: ${safeArea}${coords}. Ulaşım ve otobüs/aktarma önerilerini bu başlangıç noktasına göre özelleştir.]\n\n${message}`;
  }

  const model = env?.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const payload = {
    model,
    system_instruction: SYSTEM_INSTRUCTION,
    input: inputText,
    generation_config: {
      max_output_tokens: 550,
    },
  };

  if (typeof body?.previous_interaction_id === "string" && body.previous_interaction_id.trim()) {
    payload.previous_interaction_id = body.previous_interaction_id.trim();
  }

  try {
    const resp = await fetch("https://generativelanguage.googleapis.com/v1/interactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      return new Response(
        JSON.stringify({ error: "Gemini API error", status: resp.status, detail: errText.slice(0, 200), fallback: true }),
        { status: 502, headers }
      );
    }

    const data = await resp.json();
    const reply = extractTextFromInteraction(data);
    if (!reply) {
      return new Response(JSON.stringify({ error: "Empty model reply", fallback: true }), { status: 502, headers });
    }

    return new Response(
      JSON.stringify({
        reply,
        interaction_id: data?.id || null,
        model,
      }),
      { status: 200, headers }
    );
  } catch {
    return new Response(JSON.stringify({ error: "Upstream request failed", fallback: true }), {
      status: 502,
      headers,
    });
  }
}
