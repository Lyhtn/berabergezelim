// js/route-intel.js — Beraber Gezelim Doğrulanmış Denizli Rota İstihbaratı, Hızlı Bilgi Kartı, Otobüs Rozetleri & GPS Konuma Göre Ulaşım Motoru
(() => {
  "use strict";

  // Denizli'nin 8 ana ulaşım bölgesi (gerçek koordinat + doğrulanmış otobüs/aktarma ağı)
  const DENIZLI_HUBS = [
    {
      id: "cinar",
      name: "Delikliçınar Meydanı (Merkez)",
      lat: 37.7745,
      lng: 29.0865,
      toOtogar: "110, 140 veya 210 hatlarıyla ~10 dk'da Otogar'a geçebilirsiniz.",
      toBayramyeri: "110, 120 veya 140 hatlarıyla 5 dk'da (veya 12 dk yürüyerek) Bayramyeri'ne ulaşabilirsiniz.",
      toCinar: "Zaten Delikliçınar merkezindesiniz; yürüyerek birkaç dakikada ulaşabilirsiniz.",
      toTeleferik: "Gazi Bulvarı'ndan doğrudan 130 numaralı belediye otobüsüyle ~18 dk'da Teleferik durağına gidersiniz.",
      toCamlik: "Gazi Bulvarı'ndan 120 veya 300 numaralı otobüslerle ~15 dk'da Çamlık'a çıkabilirsiniz.",
      toSeyir: "120, 130 veya 190 hatlarıyla Seyir Tepesi yönüne doğrudan geçebilirsiniz."
    },
    {
      id: "pau",
      name: "Pamukkale Üniversitesi / Kınıklı",
      lat: 37.7405,
      lng: 29.1028,
      toOtogar: "120, 250 veya Kınıklı–Otogar minibüsleriyle ~20 dk'da Denizli Otogarı'na inebilirsiniz.",
      toBayramyeri: "120 veya 140 hatlarıyla doğrudan Bayramyeri / Kaleiçi'ne (~18 dk) inebilirsiniz.",
      toCinar: "130, 190 veya 300 hatlarıyla ~14 dk'da Delikliçınar Meydanı'na ulaşabilirsiniz.",
      toTeleferik: "PAÜ / Kınıklı hattından doğrudan 130 numaralı belediye otobüsüyle ~12 dk'da Teleferik'e varırsınız.",
      toCamlik: "120, 250 veya 300 hatlarıyla ~8 dk'da Çamlık Parkı'na ulaşabilirsiniz.",
      toSeyir: "120, 122, 130 veya 190 hatları ve Kınıklı minibüsleriyle ~10 dk'da Seyir Tepesi'ndesiniz."
    },
    {
      id: "otogar",
      name: "Denizli Otogarı (İstasyon / Peronlar)",
      lat: 37.7852,
      lng: 29.0894,
      toOtogar: "Zaten Denizli Otogarı'ndasınız — alt kat (bodrum kat) ilçe peronlarından doğrudan binebilirsiniz.",
      toBayramyeri: "110, 140, 210 veya 240 hatlarıyla ~8 dk'da Bayramyeri'ndesiniz.",
      toCinar: "110, 140 veya 210 hatlarıyla ~10 dk'da Delikliçınar Meydanı'na ulaşabilirsiniz.",
      toTeleferik: "Önce 110/140 ile Gazi Bulvarı'na geçip 130 veya 131 numaralı Teleferik otobüsüne aktarma yapabilirsiniz.",
      toCamlik: "250 veya 300 numaralı hatlarla ~18 dk'da Çamlık yönüne çıkabilirsiniz.",
      toSeyir: "Merkez hatlarıyla (140/250) Çınar veya Çamlık üzerinden 120/130/190 ile ulaşabilirsiniz."
    },
    {
      id: "bayramyeri",
      name: "Bayramyeri & Kaleiçi",
      lat: 37.7824,
      lng: 29.0812,
      toOtogar: "110, 210 veya 240 hatlarıyla ~6–8 dk'da (veya yürüyerek ~15 dk) Otogar'a geçebilirsiniz.",
      toBayramyeri: "Zaten Bayramyeri & Kaleiçi bölgesindesiniz; kısa bir yürüyüşle ulaşabilirsiniz.",
      toCinar: "110, 120 veya 140 hatlarıyla 5 dk'da Delikliçınar'a geçebilirsiniz.",
      toTeleferik: "Çınar üzerinden 130 veya 131 numaralı otobüsle ~20 dk'da Teleferik durağına çıkabilirsiniz.",
      toCamlik: "Bayramyeri'nden 120 numaralı otobüsle doğrudan Çamlık Parkı'na (~18 dk) çıkabilirsiniz.",
      toSeyir: "120 numaralı hatla doğrudan Seyir Tepesi yönüne çıkabilirsiniz."
    },
    {
      id: "forum",
      name: "Forum Çamlık & Çamlık Bulvarı",
      lat: 37.7524,
      lng: 29.0926,
      toOtogar: "250 veya 120 hatlarıyla ~15–18 dk'da Denizli Otogarı'na inebilirsiniz.",
      toBayramyeri: "120 numaralı hatla ~14 dk'da Bayramyeri / Kaleiçi'ne inebilirsiniz.",
      toCinar: "120, 300 veya 350 hatlarıyla ~10 dk'da Delikliçınar Meydanı'na ulaşabilirsiniz.",
      toTeleferik: "130 veya 131 hatlarına geçerek ~12–15 dk'da Teleferik alt istasyonuna varabilirsiniz.",
      toCamlik: "120, 250, 300 veya 350 hatlarıyla ~5 dk'da (veya yürüyerek) Çamlık Parkı'ndasınız.",
      toSeyir: "120 veya 130 hatlarıyla ~10 dk'da Seyir Tepesi Şehir Ormanı'na ulaşabilirsiniz."
    },
    {
      id: "servergazi",
      name: "Servergazi & Yenişehir",
      lat: 37.7689,
      lng: 29.0410,
      toOtogar: "220 veya 240 hatlarıyla Bayramyeri / Otogar yönüne (~20 dk) inip ilgili perondan aktarma yapabilirsiniz.",
      toBayramyeri: "240 veya 220 hatlarıyla doğrudan Bayramyeri'ne (~15 dk) inebilirsiniz.",
      toCinar: "300 veya 320 hatlarıyla Gazi Bulvarı / Delikliçınar'a (~15 dk) ulaşabilirsiniz.",
      toTeleferik: "300/320 ile Delikliçınar'a geçip 130 veya 131 Teleferik otobüsüne aktarma yapabilirsiniz.",
      toCamlik: "300 numaralı hatla Çınar üzerinden Çamlık Parkı'na ulaşabilirsiniz.",
      toSeyir: "Delikliçınar aktarmasıyla 120, 130 veya 190 hatlarına geçebilirsiniz."
    },
    {
      id: "adalet",
      name: "Adalet & İncilipınar",
      lat: 37.7668,
      lng: 29.1066,
      toOtogar: "250 veya merkez hatlarıyla ~12–15 dk'da Denizli Otogarı'na geçebilirsiniz.",
      toBayramyeri: "140 veya 250 hatlarıyla ~12 dk'da Bayramyeri'ne inebilirsiniz.",
      toCinar: "190, 380 veya 390 hatlarıyla ~8–10 dk'da Delikliçınar'a ulaşabilirsiniz.",
      toTeleferik: "Gazi Bulvarı veya Kınıklı üzerinden 130/131 ile Teleferik'e geçebilirsiniz.",
      toCamlik: "250 numaralı otobüsle ~10–12 dk'da Çamlık Parkı'na ulaşabilirsiniz.",
      toSeyir: "190 numaralı hatla Seyir Tepesi yönüne geçebilirsiniz."
    },
    {
      id: "pamukkale-hub",
      name: "Pamukkale & Karahayıt Bölgesi",
      lat: 37.9204,
      lng: 29.1210,
      toOtogar: "Pamukkale–Denizli minibüsleri (Peron 76 hattı) veya 230 otobüsüyle ~25–30 dk'da Denizli Otogarı'na inebilirsiniz.",
      toBayramyeri: "230 otobüsü veya Pamukkale minibüsüyle Otogar'a inip 110/210 ile Bayramyeri'ne geçebilirsiniz.",
      toCinar: "Pamukkale minibüsüyle Otogar'a inip 110/140 ile Delikliçınar'a ulaşabilirsiniz.",
      toTeleferik: "Pamukkale'den Otogar'a inip merkezden 130/131 Teleferik hattına aktarma yapabilirsiniz.",
      toCamlik: "Pamukkale'den Otogar'a inip 250 veya 300 ile Çamlık'a çıkabilirsiniz.",
      toSeyir: "Pamukkale'den Otogar'a inip Çınar aktarmasıyla 120/130/190 hatlarını kullanabilirsiniz."
    }
  ];

  // Tüm 37 seçkin Denizli rotası: GPS koordinatları, Hızlı Bilgi Kartı, Otobüs Rozetleri & 2. Açı Görseli
  const ROUTE_INTEL = {
    "pamukkale.html": {
      name: "Pamukkale & Hierapolis",
      lat: 37.9250,
      lng: 29.1258,
      mapsQuery: "Pamukkale Travertenleri, Denizli",
      zone: "pamukkale",
      secondImg: "img/pamukkale-hierapolis.webp",
      secondAlt: "Hierapolis Antik Tiyatrosu — Pamukkale, Denizli",
      lines: [
        { label: "OTOBÜS 230", kind: "bus" },
        { label: "OTOGAR PERON 76", kind: "peron" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "08:00–10:00 veya gün batımı" },
        { label: "GEZİ SÜRESİ", value: "3 – 4 saat" },
        { label: "GİRİŞ / KART", value: "MüzeKart geçerli (Antik Havuz ayrı)" },
        { label: "KONSEPT", value: "UNESCO Mirası · Termal · Çift & Aile" }
      ]
    },
    "teleferik.html": {
      name: "Denizli Teleferik & Bağbaşı Yaylası",
      lat: 37.7146,
      lng: 29.1373,
      mapsQuery: "Denizli Teleferik ve Bağbaşı Yaylası, Denizli",
      zone: "teleferik",
      secondImg: "img/teleferik-manzara.webp",
      secondAlt: "Bağbaşı Yaylası ve Denizli Teleferik panoramik seyir manzarası",
      lines: [
        { label: "OTOBÜS 130", kind: "bus" },
        { label: "OTOBÜS 131", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Öğleden sonra & gün batımı" },
        { label: "GEZİ SÜRESİ", value: "2 – 3 saat (yayla dahil)" },
        { label: "GİRİŞ / KART", value: "Belediye teleferik bileti" },
        { label: "KONSEPT", value: "1400m Rakım · Manzara & Yayla" }
      ]
    },
    "kaleici.html": {
      name: "Tarihi Kaleiçi Çarşısı",
      lat: 37.7858,
      lng: 29.0844,
      mapsQuery: "Kaleiçi Çarşısı, Denizli",
      zone: "bayramyeri",
      lines: [
        { label: "OTOBÜS 110", kind: "bus" },
        { label: "OTOBÜS 120", kind: "bus" },
        { label: "OTOBÜS 140", kind: "bus" },
        { label: "OTOBÜS 460", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "11:00–17:00 (öğle kebabı + çarşı)" },
        { label: "GEZİ SÜRESİ", value: "1,5 – 2 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz açık çarşı" },
        { label: "KONSEPT", value: "Denizli Kebabı · Zanaat & Bakırcılar" }
      ]
    },
    "camlik.html": {
      name: "Çamlık Parkı",
      lat: 37.7414,
      lng: 29.0900,
      mapsQuery: "Çamlık Parkı, Denizli",
      zone: "camlik",
      lines: [
        { label: "OTOBÜS 120", kind: "bus" },
        { label: "OTOBÜS 250", kind: "bus" },
        { label: "OTOBÜS 300", kind: "bus" },
        { label: "OTOBÜS 350", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Sabah yürüyüşü veya serin akşamüstü" },
        { label: "GEZİ SÜRESİ", value: "1,5 – 2,5 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz şehir ormanı" },
        { label: "KONSEPT", value: "Kızılçam · Koşu, Piknik & Kahve" }
      ]
    },
    "seyirtepesi.html": {
      name: "Seyir Tepesi Şehir Ormanı",
      lat: 37.7352,
      lng: 29.0887,
      mapsQuery: "Denizli Seyir Tepesi Şehir Ormanı",
      zone: "seyir",
      lines: [
        { label: "OTOBÜS 120", kind: "bus" },
        { label: "OTOBÜS 122", kind: "bus" },
        { label: "OTOBÜS 130", kind: "bus" },
        { label: "OTOBÜS 190", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Gün batımı & gece şehir ışıkları" },
        { label: "GEZİ SÜRESİ", value: "1,5 – 2 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz seyir parkı" },
        { label: "KONSEPT", value: "Panoramik Manzara · Çift & Aile" }
      ]
    },
    "laodikya.html": {
      name: "Laodikeia Antik Kenti",
      lat: 37.8367,
      lng: 29.1078,
      mapsQuery: "Laodikeia Antik Kenti, Denizli",
      zone: "pamukkale",
      secondImg: "img/laodikya-2.webp",
      secondAlt: "Laodikeia Antik Stadyumu ve anıtsal Lykos Vadisi kalıntıları",
      lines: [
        { label: "OTOBÜS 230", kind: "bus" },
        { label: "OTOGAR PERON 76", kind: "peron" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "08:30–11:00 veya gün batımı" },
        { label: "GEZİ SÜRESİ", value: "2 – 3 saat" },
        { label: "GİRİŞ / KART", value: "MüzeKart geçerli" },
        { label: "KONSEPT", value: "UNESCO Geçici Miras · Antik Kent" }
      ]
    },
    "tripolis.html": {
      name: "Tripolis Antik Kenti",
      lat: 38.0377,
      lng: 28.9515,
      mapsQuery: "Tripolis Antik Kenti, Yenicekent, Buldan, Denizli",
      zone: "district",
      secondImg: "img/tripolis-2.webp",
      secondAlt: "Tripolis Antik Kenti sütunlu cadde ve agora kalıntıları",
      lines: [
        { label: "OTOGAR BULDAN / YENİCEKENT", kind: "peron" },
        { label: "YENİCEKENT TAKSİ 2 KM", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "09:00–17:00 (bahar & sonbahar)" },
        { label: "GEZİ SÜRESİ", value: "2 – 2,5 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz ören yeri" },
        { label: "KONSEPT", value: "Büyük Menderes · Agora & Sütunlu Cadde" }
      ]
    },
    "akhan-kervansarayi.html": {
      name: "Akhan Kervansarayı",
      lat: 37.8183,
      lng: 29.1356,
      mapsQuery: "Akhan Kervansarayı, Pamukkale, Denizli",
      zone: "pamukkale",
      lines: [
        { label: "OTOBÜS 230", kind: "bus" },
        { label: "OTOGAR HONAZ / AKHAN", kind: "peron" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Gündüz saatleri & altın saat ışığı" },
        { label: "GEZİ SÜRESİ", value: "45 – 60 dakika" },
        { label: "GİRİŞ / KART", value: "Ücretsiz tarihi yapı" },
        { label: "KONSEPT", value: "1253 Selçuklu Mirası · İpek Yolu" }
      ]
    },
    "hierapolis-muzesi.html": {
      name: "Hierapolis Arkeoloji Müzesi",
      lat: 37.9250,
      lng: 29.1239,
      mapsQuery: "Hierapolis Arkeoloji Müzesi, Pamukkale, Denizli",
      zone: "pamukkale",
      secondImg: "img/pamukkale-hierapolis.webp",
      secondAlt: "Hierapolis Antik Tiyatrosu ve Roma Hamamı müze kompleksi",
      lines: [
        { label: "OTOBÜS 230", kind: "bus" },
        { label: "OTOGAR PERON 76", kind: "peron" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "08:30–17:00 (yazın sabah/ikindi)" },
        { label: "GEZİ SÜRESİ", value: "1 – 1,5 saat" },
        { label: "GİRİŞ / KART", value: "MüzeKart geçerli (ören yeri içi)" },
        { label: "KONSEPT", value: "MS 2. yy Roma Hamamı · Heykel & Lahit" }
      ]
    },
    "tabae-antik-kenti.html": {
      name: "Tabae Antik Kenti (Kale-i Tavas)",
      lat: 37.4392,
      lng: 28.8453,
      mapsQuery: "Tabae Antik Kenti, Kale, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR KALE / TAVAS", kind: "peron" },
        { label: "KALE TAKSİ 2 KM", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "İlkbahar & sonbahar gündüz" },
        { label: "GEZİ SÜRESİ", value: "1,5 – 2 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz ören yeri" },
        { label: "KONSEPT", value: "Kayalık Kale · Roma & Osmanlı Katmanı" }
      ]
    },
    "isikli-golu.html": {
      name: "Işıklı Gölü Nilüfer Bahçeleri",
      lat: 38.2317,
      lng: 29.9003,
      mapsQuery: "Işıklı Gölü, Çivril, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR ÇİVRİL", kind: "peron" },
        { label: "BEYDİLLİ TEKNE İSKELESİ", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Mayıs – Ağustos, 07:30–11:30" },
        { label: "GEZİ SÜRESİ", value: "2,5 – 3 saat (tekne turu dahil)" },
        { label: "GİRİŞ / KART", value: "Ücretsiz kıyı (sandal turu ücretli)" },
        { label: "KONSEPT", value: "Nilüfer Tarlası · Tekne & Fotoğraf" }
      ]
    },
    "honaz-dagi.html": {
      name: "Honaz Dağı Milli Parkı",
      lat: 37.6786,
      lng: 29.2844,
      mapsQuery: "Honaz Dağı Milli Parkı, Honaz, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR HONAZ", kind: "peron" },
        { label: "CANKURTARAN YOLU", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Nisan – Ekim, sabah saatleri" },
        { label: "GEZİ SÜRESİ", value: "2,5 – 4 saat" },
        { label: "GİRİŞ / KART", value: "Milli park giriş tarifesi" },
        { label: "KONSEPT", value: "2571m Ege Zirvesi · Trekking & Doğa" }
      ]
    },
    "incegiz-kanyonu.html": {
      name: "İncegiz (Arapapıştı) Kanyonu",
      lat: 37.5477,
      lng: 28.5775,
      mapsQuery: "İncegiz Arapapıştı Kanyonu, Kale, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR KALE", kind: "peron" },
        { label: "İNCEGİZ / KEMER BARAJI", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Nisan – Haziran (zümrüt su dönemi)" },
        { label: "GEZİ SÜRESİ", value: "2,5 – 3,5 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz seyir (tekne turu ücretli)" },
        { label: "KONSEPT", value: "380m Kanyon · Zümrüt Su & Tekne" }
      ]
    },
    "atatürk.html": {
      name: "Atatürk ve Etnografya Müzesi",
      lat: 37.7838,
      lng: 29.0835,
      mapsQuery: "Denizli Atatürk ve Etnografya Müzesi",
      zone: "bayramyeri",
      lines: [
        { label: "OTOBÜS 110", kind: "bus" },
        { label: "OTOBÜS 120", kind: "bus" },
        { label: "OTOBÜS 140", kind: "bus" },
        { label: "OTOBÜS 460", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "09:30–16:30 (Pazartesi kapalı olabilir)" },
        { label: "GEZİ SÜRESİ", value: "45 – 60 dakika" },
        { label: "GİRİŞ / KART", value: "Ücretsiz (Kültür Bakanlığı müzesi)" },
        { label: "KONSEPT", value: "Cumhuriyet Mirası · Tarihi Konak" }
      ]
    },
    "kentmuzesi.html": {
      name: "Denizli Kent Müzesi",
      lat: 37.7819,
      lng: 29.0853,
      mapsQuery: "Denizli Büyükşehir Belediyesi Kent Müzesi",
      zone: "cinar",
      lines: [
        { label: "OTOBÜS 130", kind: "bus" },
        { label: "OTOBÜS 140", kind: "bus" },
        { label: "OTOBÜS 190", kind: "bus" },
        { label: "OTOBÜS 300", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "10:00–17:00" },
        { label: "GEZİ SÜRESİ", value: "1 – 1,5 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz belediye müzesi" },
        { label: "KONSEPT", value: "Şehir Tarihi · Etkileşimli Sergi" }
      ]
    },
    "babadaglı.html": {
      name: "Babadağlılar İşhanı & Tekstil Çarşısı",
      lat: 37.7831,
      lng: 29.0867,
      mapsQuery: "Babadağlılar İşhanı, Denizli",
      zone: "bayramyeri",
      secondImg: "img/babadagdokuma.webp",
      secondAlt: "Denizli geleneksel pamuk dokuma tezgahları ve tekstil mirası",
      lines: [
        { label: "OTOBÜS 110", kind: "bus" },
        { label: "OTOBÜS 120", kind: "bus" },
        { label: "OTOBÜS 140", kind: "bus" },
        { label: "OTOBÜS 210", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "10:00–18:00 (Pazar kapalı olabilir)" },
        { label: "GEZİ SÜRESİ", value: "1 – 1,5 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz çarşı girişi" },
        { label: "KONSEPT", value: "Havlu · Bornoz · Buldan Bezi" }
      ]
    },
    "denizli-horozcam-heykeli.html": {
      name: "Delikliçınar Cam Horoz Heykeli",
      lat: 37.7732,
      lng: 29.0872,
      mapsQuery: "Delikliçınar Meydanı Cam Horoz Heykeli, Denizli",
      zone: "cinar",
      secondImg: "img/denizlihorozuhediyelik.webp",
      secondAlt: "Denizli'nin simgesi horoz motifi ve meydan atmosferi",
      lines: [
        { label: "OTOBÜS 130", kind: "bus" },
        { label: "OTOBÜS 140", kind: "bus" },
        { label: "OTOBÜS 190", kind: "bus" },
        { label: "OTOBÜS 300", kind: "bus" },
        { label: "OTOBÜS 380", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Akşam ışıklandırması & fotoğraf saati" },
        { label: "GEZİ SÜRESİ", value: "20 – 30 dakika" },
        { label: "GİRİŞ / KART", value: "Ücretsiz meydan simgesi" },
        { label: "KONSEPT", value: "Şehir Simgesi · Buluşma Noktası" }
      ]
    },
    "kaklikmagrası.html": {
      name: "Kaklık Mağarası",
      lat: 37.8558,
      lng: 29.3856,
      mapsQuery: "Kaklık Mağarası, Honaz, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR HONAZ/KAKLIK", kind: "peron" },
        { label: "KAKLIK TAKSİ 3 KM", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "10:00–15:00 (gün ışığı mağaraya vururken)" },
        { label: "GEZİ SÜRESİ", value: "1 – 1,5 saat" },
        { label: "GİRİŞ / KART", value: "Belediye gişe bileti" },
        { label: "KONSEPT", value: "Yeraltı Pamukkalesi · Kükürtlü Su" }
      ]
    },
    "keleglan-magrasi.html": {
      name: "Keloğlan Mağarası (Dodurgalar)",
      lat: 37.3875,
      lng: 29.4997,
      mapsQuery: "Keloğlan Mağarası, Acıpayam, Denizli",
      zone: "district",
      secondImg: "img/keloglan-sarkit.webp",
      secondAlt: "Keloğlan Mağarası doğal sarkıt, dikit ve sütun galerisi",
      lines: [
        { label: "OTOGAR ACIPAYAM", kind: "peron" },
        { label: "DODURGALAR MİNİBÜS", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "10:00–16:30 (yazın doğal serinlik)" },
        { label: "GEZİ SÜRESİ", value: "45 – 60 dakika" },
        { label: "GİRİŞ / KART", value: "Gişe giriş bileti" },
        { label: "KONSEPT", value: "Sarkıt & Dikit · Doğa Harikası" }
      ]
    },
    "acipayamkanyonu.html": {
      name: "Acıpayam Kanyonu",
      lat: 37.2427,
      lng: 29.1792,
      mapsQuery: "Acıpayam Kanyonu, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR ACIPAYAM", kind: "peron" },
        { label: "İLÇE TAKSİ / ARAÇ", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "İlkbahar – Sonbahar, sabah saatleri" },
        { label: "GEZİ SÜRESİ", value: "2 – 3 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz doğal kanyon" },
        { label: "KONSEPT", value: "Doğa Yürüyüşü · Kanyon & Fotoğraf" }
      ]
    },
    "suleymanligolu.html": {
      name: "Süleymanlı Yayla Gölü (Buldan)",
      lat: 38.0470,
      lng: 28.7640,
      mapsQuery: "Süleymanlı Yayla Gölü, Buldan, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR BULDAN", kind: "peron" },
        { label: "BULDAN TAKSİ 8 KM", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Mayıs – Eylül, sabah sis ve kuş gözlemi" },
        { label: "GEZİ SÜRESİ", value: "2 – 3 saat (+ Buldan çarşısı)" },
        { label: "GİRİŞ / KART", value: "Ücretsiz tabiat alanı" },
        { label: "KONSEPT", value: "Nilüfer Gölü · Piknik & Buldan Bezi" }
      ]
    },
    "gunayselalesi.html": {
      name: "Güney Şelalesi",
      lat: 38.1198,
      lng: 29.0607,
      mapsQuery: "Güney Şelalesi, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR GÜNEY", kind: "peron" },
        { label: "GÜNEY TAKSİ 4 KM", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Nisan – Haziran (su debisi en yüksek)" },
        { label: "GEZİ SÜRESİ", value: "1,5 – 2 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz tabiat anıtı" },
        { label: "KONSEPT", value: "Şelale · Serin Vadi & Fotoğraf" }
      ]
    },
    "sakizciler-selalesi.html": {
      name: "Sakızcılar (Ağlayan Kaya) Şelalesi",
      lat: 38.0273,
      lng: 29.2719,
      mapsQuery: "Sakızcılar Ağlayan Kaya Şelalesi, Çal, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR ÇAL", kind: "peron" },
        { label: "ÇAL – SAKIZCILAR", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "İlkbahar & yaz öğle sıcağında serin kaçış" },
        { label: "GEZİ SÜRESİ", value: "2 saat (alabalık molası dahil)" },
        { label: "GİRİŞ / KART", value: "Ücretsiz doğal alan" },
        { label: "KONSEPT", value: "Ağlayan Kaya · Yeşil Vadi & Alabalık" }
      ]
    },
    "topuklu-yaylasi.html": {
      name: "Topuklu Yaylası (Beyağaç)",
      lat: 37.1725,
      lng: 28.8564,
      mapsQuery: "Topuklu Yaylası, Beyağaç, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR BEYAĞAÇ", kind: "peron" },
        { label: "YAYLA ARACI / ÖZEL ARAÇ", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Haziran – Eylül (yayla & yıldız gözlemi)" },
        { label: "GEZİ SÜRESİ", value: "Yarım gün veya kamp konaklama" },
        { label: "GİRİŞ / KART", value: "Ücretsiz yayla alanı" },
        { label: "KONSEPT", value: "1700m Karaçam · Kamp & Gökyüzü" }
      ]
    },
    "kartal-golu.html": {
      name: "Kartal Gölü (1903m)",
      lat: 37.0959,
      lng: 28.8501,
      mapsQuery: "Kartal Gölü, Beyağaç, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR BEYAĞAÇ", kind: "peron" },
        { label: "SON ETAP 4X4 ARAÇ ŞART", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Haziran – Ekim (kışın karla kapalı)" },
        { label: "GEZİ SÜRESİ", value: "Tam gün doğa keşfi" },
        { label: "GİRİŞ / KART", value: "Ücretsiz koruma alanı" },
        { label: "KONSEPT", value: "1903m Buzul Gölü · Anıt Karaçam" }
      ]
    },
    "karahayit-kirmizisu.html": {
      name: "Karahayıt Kırmızı Su & Termal",
      lat: 37.9654,
      lng: 29.1027,
      mapsQuery: "Karahayıt Kırmızı Su, Pamukkale, Denizli",
      zone: "pamukkale",
      lines: [
        { label: "OTOBÜS 230", kind: "bus" },
        { label: "OTOGAR PERON 76", kind: "peron" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Akşamüstü & kışın buharlı akşamlar" },
        { label: "GEZİ SÜRESİ", value: "1,5 – 2 saat" },
        { label: "GİRİŞ / KART", value: "Açık kaynak alanı ücretsiz" },
        { label: "KONSEPT", value: "58°C Demir Mineralli Kızıl Traverten" }
      ]
    },
    "colossae-antik-kenti.html": {
      name: "Colossae (Kolossai) Antik Kenti",
      lat: 37.7906,
      lng: 29.2592,
      mapsQuery: "Colossae Antik Kenti, Honaz, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR HONAZ", kind: "peron" },
        { label: "HONAZ YOLU ~25 DK", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Sabah & ikindi ışığı" },
        { label: "GEZİ SÜRESİ", value: "1 – 1,5 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz arkeolojik höyük alanı" },
        { label: "KONSEPT", value: "Lykos Vadisi · Antik Kalıntılar" }
      ]
    },
    "cardak-kervansarayi.html": {
      name: "Çardak (Hanabad) Kervansarayı",
      lat: 37.8261,
      lng: 29.6758,
      mapsQuery: "Çardak Hanabad Kervansarayı, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR ÇARDAK / BOZKURT", kind: "peron" },
        { label: "İLÇE MERKEZİ YÜRÜYÜŞ", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "10:00–17:00" },
        { label: "GEZİ SÜRESİ", value: "45 – 60 dakika" },
        { label: "GİRİŞ / KART", value: "Ücretsiz tarihi Selçuklu hanı" },
        { label: "KONSEPT", value: "1230 Selçuklu · Hayvan Figürlü Kapı" }
      ]
    },
    "buldan-tarihi-evleri.html": {
      name: "Buldan Tarihi Konağı & Dokuma Çarşısı",
      lat: 38.0453,
      lng: 28.8314,
      mapsQuery: "Buldan Tarihi Çarşı ve Evleri, Denizli",
      zone: "district",
      secondImg: "img/buldan-bezi.webp",
      secondAlt: "El işlemeli özgün Buldan Bezi tekstilleri",
      lines: [
        { label: "OTOGAR BULDAN", kind: "peron" },
        { label: "İLÇE MERKEZİ YÜRÜYÜŞ", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "10:00–17:00 (tezgâhlar açıkken)" },
        { label: "GEZİ SÜRESİ", value: "2 – 3 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz tarihi çarşı & konak" },
        { label: "KONSEPT", value: "Osmanlı Konağı · Buldan Bezi" }
      ]
    },
    "hierapolis-antik-havuz.html": {
      name: "Hierapolis Antik Havuz (Kleopatra)",
      lat: 37.9225,
      lng: 29.1283,
      mapsQuery: "Hierapolis Antik Havuz, Pamukkale, Denizli",
      zone: "pamukkale",
      secondImg: "img/pamukkale-hierapolis.webp",
      secondAlt: "Hierapolis Antik Tiyatrosu ve ören yeri kompleksi",
      lines: [
        { label: "OTOBÜS 230", kind: "bus" },
        { label: "OTOGAR PERON 76", kind: "peron" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "08:30–11:00 (berrak su & sakinlik)" },
        { label: "GEZİ SÜRESİ", value: "1,5 – 2 saat" },
        { label: "GİRİŞ / KART", value: "Yüzme bileti gişeden (seyir ücretsiz)" },
        { label: "KONSEPT", value: "36°C Termal · Batık Roma Sütunları" }
      ]
    },
    "hierapolis-martyrium.html": {
      name: "Aziz Philippus Martyriumu (Hierapolis)",
      lat: 37.9288,
      lng: 29.1319,
      mapsQuery: "St. Philip Martyrion, Hierapolis, Pamukkale, Denizli",
      zone: "pamukkale",
      secondImg: "img/hierapolis-martyrium-2.webp",
      secondAlt: "Aziz Philippus Martyriumu sütunlu anıt avlusu",
      lines: [
        { label: "OTOBÜS 230", kind: "bus" },
        { label: "OTOGAR PERON 76", kind: "peron" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "08:30–11:00 veya ikindi güneşi" },
        { label: "GEZİ SÜRESİ", value: "1,5 saat (tepe yürüyüşü dahil)" },
        { label: "GİRİŞ / KART", value: "Hierapolis MüzeKart kapsar" },
        { label: "KONSEPT", value: "MS 5. yy Sekizgen Anıt · Panorama" }
      ]
    },
    "beycesultan-hoyugu.html": {
      name: "Beycesultan Höyüğü & Türbesi",
      lat: 38.2500,
      lng: 29.7000,
      mapsQuery: "Beycesultan Höyüğü, Çivril, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR ÇİVRİL", kind: "peron" },
        { label: "MENTEŞ YOLU", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "İlkbahar & sonbahar gündüz" },
        { label: "GEZİ SÜRESİ", value: "1 – 1,5 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz açık ören yeri" },
        { label: "KONSEPT", value: "Tunç Çağı Sarayı · Selçuklu Türbesi" }
      ]
    },
    "hancalar-koprusu.html": {
      name: "Tarihi Hancalar Köprüsü",
      lat: 38.1316,
      lng: 29.4333,
      mapsQuery: "Tarihi Hancalar Köprüsü, Çal, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR ÇAL", kind: "peron" },
        { label: "HANCALAR YOLU", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Gün ışığı & altın saat" },
        { label: "GEZİ SÜRESİ", value: "45 dakika (+ Çal şelale rotası)" },
        { label: "GİRİŞ / KART", value: "Ücretsiz tarihi taş köprü" },
        { label: "KONSEPT", value: "Büyük Menderes · 3 Kemerli Taş Köprü" }
      ]
    },
    "husameddin-gazi-turbesi.html": {
      name: "Hüsameddin Gazi Bey Türbesi",
      lat: 37.9790,
      lng: 29.6090,
      mapsQuery: "Hüsameddin Gazi Türbesi, Baklan, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR BAKLAN / ÇİVRİL", kind: "peron" },
        { label: "BAKLAN MERKEZ", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Gün boyu açık" },
        { label: "GEZİ SÜRESİ", value: "30 – 45 dakika" },
        { label: "GİRİŞ / KART", value: "Ücretsiz tarihi anıt" },
        { label: "KONSEPT", value: "1252 Selçuklu · Taş Taç Kapı" }
      ]
    },
    "yazir-camii.html": {
      name: "Tarihi Yazır Camii & Anıt Çınar",
      lat: 37.3647,
      lng: 29.5594,
      mapsQuery: "Tarihi Yazır Camii, Acıpayam, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR ACIPAYAM", kind: "peron" },
        { label: "YAZIR TAKSİ", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Gündüz (namaz saatleri dışı)" },
        { label: "GEZİ SÜRESİ", value: "45 dakika" },
        { label: "GİRİŞ / KART", value: "Ücretsiz tarihi cami & anıt ağaç" },
        { label: "KONSEPT", value: "1801 Kalem İşi Ahşap · Anıt Çınar" }
      ]
    },
    "acigol-kus-cenneti.html": {
      name: "Acıgöl Doğa Alanı & Tuz Tabanı",
      lat: 37.8267,
      lng: 29.8878,
      mapsQuery: "Acıgöl, Çardak, Denizli",
      zone: "district",
      lines: [
        { label: "OTOGAR ÇARDAK / DİNAR", kind: "peron" },
        { label: "ACIGÖL KIYI YOLU", kind: "bus" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Sabah erken & gün batımı" },
        { label: "GEZİ SÜRESİ", value: "1 – 1,5 saat" },
        { label: "GİRİŞ / KART", value: "Ücretsiz doğa gözlemi" },
        { label: "KONSEPT", value: "Beyaz Tuz Tabanı · Kuş Gözlemi" }
      ]
    },
    "pamukkale-balon-parasut.html": {
      name: "Pamukkale Balon & Gökyüzü Rotası",
      lat: 37.9434,
      lng: 29.1364,
      mapsQuery: "Pamukkale Sıcak Hava Balonları, Denizli",
      zone: "pamukkale",
      secondImg: "img/pamukkale-balon-2.webp",
      secondAlt: "Pamukkale travertenleri ve üzerinden yükselen sıcak hava balonu",
      lines: [
        { label: "OTOBÜS 230", kind: "bus" },
        { label: "OTOGAR PERON 76", kind: "peron" }
      ],
      quickFacts: [
        { label: "EN İYİ SAAT", value: "Balon 06:00 gün doğumu · Paraşüt 10:00–17:00" },
        { label: "GEZİ SÜRESİ", value: "1,5 – 2 saat" },
        { label: "GİRİŞ / KART", value: "Seyir ücretsiz (uçuşlar rezervasyonlu)" },
        { label: "KONSEPT", value: "Gökyüzünden Traverten · Gün Doğumu" }
      ]
    }
  };

  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function findNearestHub(lat, lng) {
    let best = DENIZLI_HUBS[0];
    let bestDist = Infinity;
    for (const h of DENIZLI_HUBS) {
      const d = haversineKm(lat, lng, h.lat, h.lng);
      if (d < bestDist) {
        bestDist = d;
        best = h;
      }
    }
    return { hub: best, hubDistKm: bestDist };
  }

  function buildTransitAdvice(originLat, originLng, route, manualHub = null) {
    const distKm = haversineKm(originLat, originLng, route.lat, route.lng);
    const roadEstKm = Math.max(0.5, distKm * 1.28);
    const transitMin = Math.max(6, Math.round((roadEstKm / 26) * 60 + 6));
    const driveMin = Math.max(4, Math.round((roadEstKm / 42) * 60 + 3));

    const nearest = manualHub
      ? { hub: manualHub, hubDistKm: 0 }
      : findNearestHub(originLat, originLng);

    const isOutsideDenizli = !manualHub && nearest.hubDistKm > 45;
    let adviceHtml = "";

    if (isOutsideDenizli) {
      adviceHtml =
        `Şu an <strong>Denizli şehir merkezi dışındasınız</strong> (hedefe kuş uçuşu ~${Math.round(distKm)} km). ` +
        `Denizli Otogarı'na ulaştıktan sonra bu rota için ana bağlantı: <strong>${route.lines.map((l) => l.label).join(" · ")}</strong>.`;
    } else if (distKm < 0.75) {
      adviceHtml =
        `Harika haber — <strong>${route.name}</strong> hedefine zaten çok yakınsınız (~${Math.round(distKm * 1000)} m)! ` +
        `Toplu taşımaya gerek kalmadan birkaç dakikada yürüyerek ulaşabilirsiniz.`;
    } else {
      const h = nearest.hub;
      let stepText = "";
      if (route.zone === "pamukkale") {
        stepText =
          h.id === "pamukkale-hub"
            ? "Zaten Pamukkale bölgesindesiniz; kısa yürüyüş veya köy içi minibüsle giriş kapısına ulaşabilirsiniz."
            : h.id === "otogar"
            ? "Otogar alt kat <strong>Peron 76</strong> Pamukkale minibüsleri veya <strong>230</strong> numaralı belediye otobüsüyle doğrudan ~25–30 dk'da gidebilirsiniz."
            : `${h.toOtogar} Ardından Otogar alt kat <strong>Peron 76</strong> minibüsü veya <strong>230</strong> otobüsüyle ~25–30 dk'da Pamukkale'desiniz.`;
      } else if (route.zone === "teleferik") {
        stepText = h.toTeleferik;
      } else if (route.zone === "camlik") {
        stepText = h.toCamlik;
      } else if (route.zone === "seyir") {
        stepText = h.toSeyir;
      } else if (route.zone === "bayramyeri") {
        stepText = h.toBayramyeri;
      } else if (route.zone === "cinar") {
        stepText = h.toCinar;
      } else {
        stepText =
          h.id === "otogar"
            ? `Otogar alt kat ilçe peronlarından <strong>${route.lines[0].label}</strong> minibüsüne doğrudan binebilirsiniz.`
            : `${h.toOtogar} Ardından ilçe peronlarından <strong>${route.lines.map((l) => l.label).join(" + ")}</strong> bağlantısıyla devam edin.`;
      }
      adviceHtml = `<strong>${h.name}</strong> çıkışlı öneri: ${stepText}`;
    }

    const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${originLat.toFixed(5)},${originLng.toFixed(5)}&destination=${encodeURIComponent(route.mapsQuery)}&travelmode=transit`;

    return {
      distKm,
      roadEstKm,
      transitMin,
      driveMin,
      areaLabel: isOutsideDenizli ? "Denizli Dışı" : nearest.hub.name,
      adviceHtml,
      mapsUrl
    };
  }

  function renderBusBadges(lines) {
    return lines
      .map(
        (l) =>
          `<span class="bus-badge ${l.kind === "peron" ? "is-peron" : ""}">` +
          `<i class="fa-solid ${l.kind === "peron" ? "fa-signs-post" : "fa-bus"}" aria-hidden="true"></i> ${l.label}` +
          `</span>`
      )
      .join("");
  }

  function getCurrentFile() {
    try {
      const raw = decodeURIComponent(window.location.pathname.split("/").pop() || "index.html").toLowerCase();
      if (!raw) return "index.html";
      return raw.endsWith(".html") ? raw : `${raw}.html`;
    } catch {
      return "index.html";
    }
  }

  // Shareable ASCII slug dönüşümleri (?rotam=pamukkale,laodikya,kaleici,babadagli)
  const SHARE_ALIAS_TO_FILE = {
    "ataturk": "atatürk.html",
    "babadagli": "babadaglı.html",
    "kaklikmagrasi": "kaklikmagrası.html",
    "laodikeia": "laodikya.html",
    "keloglan-magrasi": "keleglan-magrasi.html"
  };

  function fileToShareSlug(file) {
    if (!file) return "";
    return String(file)
      .toLowerCase()
      .replace(/\.html$/i, "")
      .replace(/ü/g, "u")
      .replace(/ı/g, "i")
      .replace(/ş/g, "s")
      .replace(/ğ/g, "g")
      .replace(/ç/g, "c")
      .replace(/ö/g, "o");
  }

  function shareSlugToFile(slug) {
    if (!slug) return null;
    let clean = "";
    try {
      clean = decodeURIComponent(String(slug)).trim().toLowerCase().replace(/\.html$/i, "");
    } catch {
      clean = String(slug).trim().toLowerCase().replace(/\.html$/i, "");
    }
    if (!clean) return null;
    if (ROUTE_INTEL[`${clean}.html`]) return `${clean}.html`;
    if (SHARE_ALIAS_TO_FILE[clean] && ROUTE_INTEL[SHARE_ALIAS_TO_FILE[clean]]) {
      return SHARE_ALIAS_TO_FILE[clean];
    }
    const matchedKey = Object.keys(ROUTE_INTEL).find((k) => fileToShareSlug(k) === clean);
    return matchedKey || null;
  }

  function buildTripShareUrl(list) {
    const clean = (Array.isArray(list) ? list : []).filter((f) => ROUTE_INTEL[f]);
    if (!clean.length) return "https://denizliyigeziyoruz.com.tr/nasilgiderim";
    const slugs = clean.map(fileToShareSlug).filter(Boolean);
    return `https://denizliyigeziyoruz.com.tr/nasilgiderim?rotam=${slugs.join(",")}`;
  }

  function buildMultiStopMapsUrl(list) {
    const clean = (Array.isArray(list) ? list : []).filter((f) => ROUTE_INTEL[f]);
    if (!clean.length) return "https://www.google.com/maps/search/?api=1&query=Denizli,Turkey";
    if (clean.length === 1) {
      return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ROUTE_INTEL[clean[0]].mapsQuery)}&travelmode=transit`;
    }
    const capped = clean.slice(0, 10);
    const first = ROUTE_INTEL[capped[0]];
    const last = ROUTE_INTEL[capped[capped.length - 1]];
    const mid = capped.slice(1, -1).map((f) => ROUTE_INTEL[f].mapsQuery);
    const wpParam = mid.length ? `&waypoints=${encodeURIComponent(mid.join("|"))}` : "";
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(first.mapsQuery)}&destination=${encodeURIComponent(last.mapsQuery)}${wpParam}&travelmode=driving`;
  }

  function copyTextRobust(text) {
    if (navigator.clipboard?.writeText) {
      return navigator.clipboard.writeText(text).catch(() => {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch {}
        ta.remove();
      });
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch {}
    ta.remove();
    return Promise.resolve();
  }

  function shareTripLink(files, triggerBtn) {
    const clean = (Array.isArray(files) ? files : getSavedTrip()).filter((f) => ROUTE_INTEL[f]);
    if (!clean.length) return;
    const shareUrl = buildTripShareUrl(clean);
    const names = clean.slice(0, 4).map((f) => ROUTE_INTEL[f].name).join(" → ");
    const shareTitle = `Denizli Gezi Planım (${clean.length} Durak)`;
    const shareText = `Denizli'yi Geziyoruz rotama göz at: ${names}`;

    const flashCopied = () => {
      if (!triggerBtn) return;
      const orig = triggerBtn.innerHTML;
      triggerBtn.classList.add("is-done");
      triggerBtn.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i> Link Kopyalandı`;
      setTimeout(() => {
        triggerBtn.classList.remove("is-done");
        triggerBtn.innerHTML = orig;
      }, 2000);
    };

    if (navigator.share) {
      navigator.share({ title: shareTitle, text: shareText, url: shareUrl }).catch(() => {
        copyTextRobust(shareUrl).then(flashCopied);
      });
    } else {
      copyTextRobust(shareUrl).then(flashCopied);
    }
  }

  let activeTripNotice = "";

  function clearSharedUrlQuery() {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has("rotam")) {
        url.searchParams.delete("rotam");
        window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      }
    } catch {}
  }

  function openTripDrawer() {
    ensureTripDrawer();
    const drawer = document.getElementById("grTripDrawer");
    const backdrop = document.getElementById("grTripBackdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.add("is-open");
    backdrop.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    syncTripUI();
  }

  function closeTripDrawer() {
    const drawer = document.getElementById("grTripDrawer");
    const backdrop = document.getElementById("grTripBackdrop");
    if (!drawer || !backdrop) return;
    drawer.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
  }

  function getSavedTripRaw() {
    try {
      const parsed = JSON.parse(localStorage.getItem(TRIP_STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed.filter((f) => ROUTE_INTEL[f]) : [];
    } catch {
      return [];
    }
  }

  function setSavedTripInternal(list, { clearNotice = true } = {}) {
    const clean = Array.from(new Set(list.filter((f) => ROUTE_INTEL[f])));
    if (clearNotice) activeTripNotice = "";
    try {
      localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(clean));
    } catch {}
    clearSharedUrlQuery();
    syncTripUI();
    return clean;
  }

  function addRoutesToTrip(files, { replace = false, openDrawer = true, notice = "" } = {}) {
    const valid = Array.from(new Set((Array.isArray(files) ? files : []).filter((f) => ROUTE_INTEL[f])));
    if (!valid.length) return [];
    const nextList = replace ? valid : Array.from(new Set([...getSavedTripRaw(), ...valid]));
    activeTripNotice = notice || (replace
      ? `Yapay Zeka önerisiyle ${valid.length} duraklık yeni plan oluşturuldu.`
      : `Yapay Zeka önerisinden ${valid.length} durak Rotam'a eklendi.`);
    setSavedTripInternal(nextList, { clearNotice: false });
    if (openDrawer) openTripDrawer();
    return nextList;
  }

  // Global paylaşım (ai-chatbot.js de aynı Denizli semt & Rotam motorunu kullanabilsin!)
  window.BERABER_GEZELIM_INTEL = {
    hubs: DENIZLI_HUBS,
    routes: ROUTE_INTEL,
    haversineKm,
    findNearestHub,
    fileToShareSlug,
    shareSlugToFile,
    buildTripShareUrl,
    buildMultiStopMapsUrl,
    shareTripLink,
    getSavedTrip: getSavedTripRaw,
    setSavedTrip: (list) => setSavedTripInternal(list),
    addRoutesToTrip,
    openTripDrawer,
    closeTripDrawer
  };

  function enhanceRouteDetailPage(file) {
    const route = ROUTE_INTEL[file];
    if (!route) return;

    // 1) Aynı fotoğraf tekrarını kaldır: 2. açı fotoğrafı varsa Bölüm 1 görselini güncelle
    if (route.secondImg) {
      const seamImg = document.querySelector("#kesif .seam-media-frame img");
      if (seamImg) {
        seamImg.src = route.secondImg;
        if (route.secondAlt) seamImg.alt = route.secondAlt;
      }
    }

    // 2) Bölüm 1 sol sütunundaki standart jenerik metni rotaya özel Hızlı Bilgi Kartı ile değiştir
    const firstCol = document.querySelector("#kesif .seam-layout > div:first-child");
    if (firstCol && route.quickFacts && !firstCol.querySelector(".route-quick-facts")) {
      const genericP = firstCol.querySelector("p.showcase-body");
      const factsEl = document.createElement("div");
      factsEl.className = "route-quick-facts";
      factsEl.innerHTML = route.quickFacts
        .map(
          (f) =>
            `<div class="rqf-item"><span class="rqf-label">${f.label}</span><span class="rqf-value">${f.value}</span></div>`
        )
        .join("");
      if (genericP) {
        genericP.replaceWith(factsEl);
      } else {
        firstCol.appendChild(factsEl);
      }
    }

    // 3) #ulasim içindeki ilk otobüs kutusuna ve sağ özet kartına şık Otobüs/Peron Hat Rozetleri ekle
    const firstSpec = document.querySelector("#ulasim .transport-spec-item");
    if (firstSpec && !firstSpec.querySelector(".bus-badge-row")) {
      const row = document.createElement("div");
      row.className = "bus-badge-row";
      row.innerHTML = renderBusBadges(route.lines);
      firstSpec.appendChild(row);
    }

    const priceCard = document.querySelector("#ulasim .price-card");
    if (!priceCard) return;

    // 3b) Gömülü harita çerçevesine telemetri koordinat şeridi & Koyu/Klasik görünüm anahtarı ekle
    const mapWrap = priceCard.querySelector(".price-card-map");
    if (mapWrap && !mapWrap.querySelector(".map-telemetry-bar")) {
      const bar = document.createElement("div");
      bar.className = "map-telemetry-bar";
      bar.innerHTML = `
        <span class="map-telemetry-coords">
          <span class="map-telemetry-dot" aria-hidden="true"></span>
          ${route.lat.toFixed(4)}° K · ${route.lng.toFixed(4)}° D
        </span>
        <span class="map-telemetry-actions">
          <button type="button" class="map-mode-toggle" aria-pressed="false" title="Harita temasını değiştir">Klasik Mod</button>
        </span>
      `;
      mapWrap.prepend(bar);
      const toggleBtn = bar.querySelector(".map-mode-toggle");
      if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
          const isLight = mapWrap.classList.toggle("is-light-map");
          toggleBtn.setAttribute("aria-pressed", String(isLight));
          toggleBtn.textContent = isLight ? "Koyu Mod" : "Klasik Mod";
        });
      }
    }

    const firstLi = priceCard.querySelector("ul li:first-child");
    if (firstLi && !firstLi.querySelector(".bus-badge-row")) {
      firstLi.innerHTML = `<strong>Ana Hat / Peron:</strong><div class="bus-badge-row" style="margin-top:0.45rem;">${renderBusBadges(route.lines)}</div>`;
    }

    // 4) Sağdaki harita kartına "📍 Konumuma Göre Otobüs & Rota Hesapla" etkileşimli modülü ekle
    if (priceCard.querySelector(".geo-transit-box")) return;

    const mapsCta = priceCard.querySelector('.portal-actions a[href*="google.com/maps/dir"]');
    const geoBox = document.createElement("div");
    geoBox.className = "geo-transit-box";
    const optionsHtml = DENIZLI_HUBS.map(
      (h) => `<option value="${h.id}">${h.name}</option>`
    ).join("");

    geoBox.innerHTML = `
      <div class="geo-transit-head">
        <span class="geo-transit-eyebrow"><i class="fa-solid fa-location-crosshairs" aria-hidden="true"></i> KONUMUNA GÖRE CANLI ROTA</span>
      </div>
      <div class="geo-transit-controls">
        <button type="button" class="geo-locate-btn" id="geoLocateBtn" data-cursor="KONUM">
          <i class="fa-solid fa-location-arrow" aria-hidden="true"></i> Konumumdan Hesapla
        </button>
        <select class="geo-district-select" id="geoDistrictSelect" aria-label="Veya Denizli semti seç">
          <option value="">Veya semt seç...</option>
          ${optionsHtml}
        </select>
      </div>
      <div class="geo-transit-result" id="geoTransitResult" aria-live="polite"></div>
    `;

    const actionsWrap = priceCard.querySelector(".portal-actions");
    if (actionsWrap) {
      actionsWrap.insertAdjacentElement("beforebegin", geoBox);
    } else {
      priceCard.appendChild(geoBox);
    }

    const locateBtn = geoBox.querySelector("#geoLocateBtn");
    const selectEl = geoBox.querySelector("#geoDistrictSelect");
    const resultEl = geoBox.querySelector("#geoTransitResult");

    const showResult = (info) => {
      const kmText = info.roadEstKm < 1 ? `${Math.round(info.distKm * 1000)} m` : `~${info.roadEstKm.toFixed(1)} km`;
      resultEl.innerHTML = `
        <div class="geo-metric-strip">
          <span class="geo-metric-pill"><i class="fa-solid fa-route" aria-hidden="true"></i> ${kmText}</span>
          <span class="geo-metric-pill"><i class="fa-solid fa-bus" aria-hidden="true"></i> Toplu Taşıma ~${info.transitMin} dk</span>
          <span class="geo-metric-pill"><i class="fa-solid fa-car" aria-hidden="true"></i> Araç ~${info.driveMin} dk</span>
        </div>
        <p class="geo-transit-advice">${info.adviceHtml}</p>
      `;
      resultEl.classList.add("is-visible");
      if (mapsCta) {
        mapsCta.href = info.mapsUrl;
        mapsCta.textContent = "Konumundan Otobüs Yol Tarifi Aç →";
      }
    };

    locateBtn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        resultEl.innerHTML = `<p class="geo-transit-advice">Tarayıcınız GPS konumunu desteklemiyor. Sağdaki listeden Denizli semtinizi seçebilirsiniz.</p>`;
        resultEl.classList.add("is-visible");
        return;
      }
      const prevHtml = locateBtn.innerHTML;
      locateBtn.disabled = true;
      locateBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Konum alınıyor...`;
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          locateBtn.disabled = false;
          locateBtn.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i> Konum Güncellendi`;
          const info = buildTransitAdvice(pos.coords.latitude, pos.coords.longitude, route, null);
          showResult(info);
        },
        () => {
          locateBtn.disabled = false;
          locateBtn.innerHTML = prevHtml;
          resultEl.innerHTML = `<p class="geo-transit-advice">Konum izni alınamadı. Dilerseniz sağdaki menüden bulunduğunuz <strong>Denizli semtini</strong> seçerek aynı hesabı anında görebilirsiniz.</p>`;
          resultEl.classList.add("is-visible");
        },
        { enableHighAccuracy: false, timeout: 9000, maximumAge: 120000 }
      );
    });

    selectEl.addEventListener("change", () => {
      const hub = DENIZLI_HUBS.find((h) => h.id === selectEl.value);
      if (!hub) return;
      const info = buildTransitAdvice(hub.lat, hub.lng, route, hub);
      showResult(info);
    });
  }

  // nasilgiderim.html: En yakın rotaları GPS/semte göre sıralama ve tüm kartlara gerçek mesafe + direkt yol tarifi ekleme!
  function enhanceNasilGiderimHub(file) {
    if (file !== "nasilgiderim.html") return;
    const filterBar = document.querySelector(".route-filter-bar");
    const grid = document.getElementById("routesGrid") || document.querySelector(".dark-collection-grid");
    if (!filterBar || !grid || document.getElementById("geoHubBanner")) return;

    const optionsHtml = DENIZLI_HUBS.map((h) => `<option value="${h.id}">${h.name}</option>`).join("");
    const banner = document.createElement("div");
    banner.id = "geoHubBanner";
    banner.className = "geo-hub-banner";
    banner.innerHTML = `
      <div class="geo-hub-copy">
        <span class="geo-transit-eyebrow"><i class="fa-solid fa-location-crosshairs" aria-hidden="true"></i> KONUMUNA GÖRE AKILLI SIRALAMA</span>
        <h3>Sana En Yakın Denizli Rotalarını &amp; Otobüslerini Gör</h3>
        <p id="geoHubStatus">Konumunu paylaş veya bulunduğun Denizli semtini seç — tüm 37 rota yakınlık sırasına göre dizilsin ve Google Haritalar rotaları senin konumundan açılsın.</p>
      </div>
      <div class="geo-transit-controls" style="min-width: min(100%, 370px);">
        <button type="button" class="geo-locate-btn" id="hubGeoBtn" data-cursor="KONUM">
          <i class="fa-solid fa-location-arrow" aria-hidden="true"></i> Konumuma Göre Sırala
        </button>
        <select class="geo-district-select" id="hubDistrictSelect" aria-label="Denizli semti seç">
          <option value="">Veya semt seç...</option>
          ${optionsHtml}
        </select>
      </div>
    `;
    filterBar.insertAdjacentElement("beforebegin", banner);

    const statusEl = banner.querySelector("#geoHubStatus");
    const btn = banner.querySelector("#hubGeoBtn");
    const selectEl = banner.querySelector("#hubDistrictSelect");

    const applyOriginToAllCards = (lat, lng, label) => {
      const cards = Array.from(grid.querySelectorAll("article"));
      const scored = cards.map((card) => {
        const detailLink = card.querySelector('a[href$=".html"]');
        const href = (detailLink?.getAttribute("href") || "").toLowerCase();
        const route = ROUTE_INTEL[href];
        if (!route) return { card, dist: 9999 };
        const km = haversineKm(lat, lng, route.lat, route.lng);
        const roadKm = Math.max(0.4, km * 1.28);
        const min = Math.max(5, Math.round((roadKm / 26) * 60 + 5));

        let badge = card.querySelector(".geo-card-distance");
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "geo-card-distance";
          const transitTag = card.querySelector(".route-transit-tag");
          if (transitTag) {
            transitTag.insertAdjacentElement("afterend", badge);
          } else {
            card.querySelector(".arch-card-body")?.appendChild(badge);
          }
        }
        badge.innerHTML = `<i class="fa-solid fa-location-dot" aria-hidden="true"></i> ~${roadKm.toFixed(1)} KM · OTOBÜS ~${min} DK`;

        const mapsBtn = card.querySelector('a[href*="google.com/maps/dir"]');
        if (mapsBtn) {
          mapsBtn.href = `https://www.google.com/maps/dir/?api=1&origin=${lat.toFixed(5)},${lng.toFixed(5)}&destination=${encodeURIComponent(route.mapsQuery)}&travelmode=transit`;
        }
        return { card, dist: km };
      });

      scored.sort((a, b) => a.dist - b.dist);
      scored.forEach((s) => grid.appendChild(s.card));
      statusEl.innerHTML = `<strong>${label}</strong> konumuna göre tüm 37 rota en yakından uzağa sıralandı ve harita butonları konumundan açılacak şekilde güncellendi.`;
    };

    btn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        statusEl.textContent = "Tarayıcınız GPS konumunu desteklemiyor; sağdan semt seçebilirsiniz.";
        return;
      }
      btn.disabled = true;
      btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Konum alınıyor...`;
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          btn.disabled = false;
          btn.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i> Konuma Göre Sıralandı`;
          const nearest = findNearestHub(pos.coords.latitude, pos.coords.longitude);
          const lbl = nearest.hubDistKm > 45 ? "Mevcut GPS Konumun" : `${nearest.hub.name} çevresi`;
          applyOriginToAllCards(pos.coords.latitude, pos.coords.longitude, lbl);
        },
        () => {
          btn.disabled = false;
          btn.innerHTML = `<i class="fa-solid fa-location-arrow" aria-hidden="true"></i> Konumuma Göre Sırala`;
          statusEl.textContent = "Konum izni alınamadı; sağdaki menüden bulunduğun Denizli semtini seçebilirsin.";
        },
        { enableHighAccuracy: false, timeout: 9000, maximumAge: 120000 }
      );
    });

    selectEl.addEventListener("change", () => {
      const hub = DENIZLI_HUBS.find((h) => h.id === selectEl.value);
      if (!hub) return;
      applyOriginToAllCards(hub.lat, hub.lng, hub.name);
    });
  }

  // =========================================================================
  // 5. "ROTAM" KİŞİSEL GEZİ PLANI SEPETİ (localStorage + WhatsApp Paylaş)
  // =========================================================================
  const TRIP_STORAGE_KEY = "dyg_trip_plan_v1";
  const ROUTE_DURATION_HOURS = {
    "pamukkale.html": 3.5,
    "laodikya.html": 2.5,
    "tripolis.html": 2.5,
    "akhan-kervansarayi.html": 1,
    "hierapolis-muzesi.html": 1.5,
    "tabae-antik-kenti.html": 2,
    "colossae-antik-kenti.html": 1.5,
    "cardak-kervansarayi.html": 1,
    "hierapolis-antik-havuz.html": 2,
    "hierapolis-martyrium.html": 1.5,
    "beycesultan-hoyugu.html": 1.5,
    "hancalar-koprusu.html": 1,
    "husameddin-gazi-turbesi.html": 1,
    "isikli-golu.html": 3,
    "honaz-dagi.html": 3,
    "incegiz-kanyonu.html": 3.5,
    "teleferik.html": 2.5,
    "kaleici.html": 1.5,
    "camlik.html": 2,
    "seyirtepesi.html": 1.5,
    "atatürk.html": 1,
    "kentmuzesi.html": 1.5,
    "babadaglı.html": 1,
    "denizli-horozcam-heykeli.html": 0.5,
    "buldan-tarihi-evleri.html": 2.5,
    "yazir-camii.html": 1,
    "kaklikmagrası.html": 1.5,
    "keleglan-magrasi.html": 1,
    "acipayamkanyonu.html": 2.5,
    "suleymanligolu.html": 2.5,
    "gunayselalesi.html": 2,
    "sakizciler-selalesi.html": 2,
    "topuklu-yaylasi.html": 4,
    "kartal-golu.html": 6,
    "karahayit-kirmizisu.html": 2,
    "acigol-kus-cenneti.html": 1.5,
    "pamukkale-balon-parasut.html": 2
  };

  function getSavedTrip() {
    return getSavedTripRaw();
  }

  function setSavedTrip(list) {
    setSavedTripInternal(list);
  }

  function toggleTripRoute(file) {
    if (!ROUTE_INTEL[file]) return;
    const list = getSavedTrip();
    if (list.includes(file)) {
      setSavedTrip(list.filter((f) => f !== file));
    } else {
      setSavedTrip([...list, file]);
    }
  }

  function smartSortTrip(list) {
    if (list.length <= 2) return list;
    // Delikliçınar merkezden başlayarak en yakın komşu sıralaması
    let curLat = 37.7745;
    let curLng = 29.0865;
    const remaining = [...list];
    const ordered = [];
    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestD = Infinity;
      for (let i = 0; i < remaining.length; i++) {
        const r = ROUTE_INTEL[remaining[i]];
        const d = haversineKm(curLat, curLng, r.lat, r.lng);
        if (d < bestD) {
          bestD = d;
          bestIdx = i;
        }
      }
      const nextFile = remaining.splice(bestIdx, 1)[0];
      ordered.push(nextFile);
      curLat = ROUTE_INTEL[nextFile].lat;
      curLng = ROUTE_INTEL[nextFile].lng;
    }
    return ordered;
  }

  function buildTripShareText(list) {
    const totalHours = list.reduce((sum, f) => sum + (ROUTE_DURATION_HOURS[f] || 1.5), 0);
    const shareUrl = buildTripShareUrl(list);
    const lines = [
      `🗺️ *Denizli Gezi Planım* (${list.length} Durak · ~${totalHours.toFixed(1).replace(".0", "")} Saat)`,
      ""
    ];
    list.forEach((f, idx) => {
      const r = ROUTE_INTEL[f];
      const busText = r.lines.map((l) => l.label).join(" / ");
      lines.push(`${idx + 1}. *${r.name}*`);
      lines.push(`   🚌 ${busText}`);
    });
    lines.push("");
    lines.push("📲 Rotayı sitede canlı aç & kendi listene ekle:");
    lines.push(shareUrl);
    return lines.join("\n");
  }

  function ensureTripDrawer() {
    if (document.getElementById("grTripDrawer")) return;

    const backdrop = document.createElement("div");
    backdrop.id = "grTripBackdrop";
    backdrop.className = "trip-drawer-backdrop";

    const drawer = document.createElement("aside");
    drawer.id = "grTripDrawer";
    drawer.className = "trip-drawer";
    drawer.setAttribute("aria-label", "Rotam gezi planı");
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML = `
      <div class="trip-drawer-head">
        <div>
          <span class="geo-transit-eyebrow"><i class="fa-solid fa-bookmark" aria-hidden="true"></i> KİŞİSEL DENİZLİ PLANIM</span>
          <h3>Rotam</h3>
        </div>
        <button type="button" class="trip-drawer-close" id="grTripClose" aria-label="Planı kapat">×</button>
      </div>
      <div class="trip-drawer-notice" id="grTripNotice" style="display:none;"></div>
      <div class="trip-drawer-summary" id="grTripSummary" style="display:none;"></div>
      <div class="trip-drawer-body" id="grTripBody"></div>
      <div class="trip-drawer-foot" id="grTripFoot" style="display:none;">
        <div class="trip-foot-primary">
          <a href="#" target="_blank" rel="noopener noreferrer" class="trip-wa-btn" id="grTripWaBtn">
            <i class="fa-brands fa-whatsapp" aria-hidden="true" style="font-size:1rem;"></i> WhatsApp'ta Paylaş
          </a>
          <button type="button" class="trip-share-btn" id="grTripShareLinkBtn">
            <i class="fa-solid fa-link" aria-hidden="true"></i> Linki Paylaş
          </button>
        </div>
        <div class="trip-foot-row">
          <button type="button" class="trip-sec-btn" id="grTripSortBtn"><i class="fa-solid fa-route" aria-hidden="true"></i> Sırala</button>
          <a href="#" target="_blank" rel="noopener noreferrer" class="trip-sec-btn" id="grTripMapsBtn"><i class="fa-solid fa-map-location-dot" aria-hidden="true"></i> Harita</a>
          <button type="button" class="trip-sec-btn" id="grTripCopyBtn"><i class="fa-regular fa-copy" aria-hidden="true"></i> Kopyala</button>
          <button type="button" class="trip-sec-btn" id="grTripClearBtn"><i class="fa-regular fa-trash-can" aria-hidden="true"></i> Temizle</button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    backdrop.addEventListener("click", closeTripDrawer);
    drawer.querySelector("#grTripClose").addEventListener("click", closeTripDrawer);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) closeTripDrawer();
    });

    const headerBtn = document.getElementById("tripHeaderBtn");
    if (headerBtn) {
      headerBtn.addEventListener("click", () => {
        if (drawer.classList.contains("is-open")) closeTripDrawer();
        else openTripDrawer();
      });
    }

    drawer.querySelector("#grTripShareLinkBtn").addEventListener("click", () => {
      const btn = drawer.querySelector("#grTripShareLinkBtn");
      shareTripLink(getSavedTrip(), btn);
    });

    drawer.querySelector("#grTripSortBtn").addEventListener("click", () => {
      const sorted = smartSortTrip(getSavedTrip());
      setSavedTrip(sorted);
    });

    drawer.querySelector("#grTripCopyBtn").addEventListener("click", () => {
      const list = getSavedTrip();
      if (!list.length) return;
      const text = buildTripShareText(list);
      const btn = drawer.querySelector("#grTripCopyBtn");
      copyTextRobust(text).then(() => {
        const orig = btn.innerHTML;
        btn.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i> Kopyalandı`;
        setTimeout(() => { btn.innerHTML = orig; }, 1800);
      });
    });

    drawer.querySelector("#grTripClearBtn").addEventListener("click", () => {
      setSavedTrip([]);
    });
  }

  function syncTripUI() {
    const list = getSavedTrip();
    const badge = document.getElementById("tripCountBadge");
    const headerBtn = document.getElementById("tripHeaderBtn");
    if (badge) badge.textContent = String(list.length);
    if (headerBtn) headerBtn.classList.toggle("has-items", list.length > 0);

    document.querySelectorAll("[data-trip-route]").forEach((btn) => {
      const f = btn.getAttribute("data-trip-route");
      const saved = list.includes(f);
      btn.classList.toggle("is-saved", saved);
      btn.innerHTML = saved
        ? `<i class="fa-solid fa-bookmark" aria-hidden="true"></i> Rotamda`
        : `<i class="fa-regular fa-bookmark" aria-hidden="true"></i> Rotama Ekle`;
    });

    const noticeEl = document.getElementById("grTripNotice");
    if (noticeEl) {
      if (activeTripNotice && list.length > 0) {
        noticeEl.style.display = "flex";
        noticeEl.innerHTML = `<i class="fa-solid fa-sparkles" aria-hidden="true"></i> <span>${activeTripNotice}</span>`;
      } else {
        noticeEl.style.display = "none";
      }
    }

    const body = document.getElementById("grTripBody");
    const summary = document.getElementById("grTripSummary");
    const foot = document.getElementById("grTripFoot");
    const waBtn = document.getElementById("grTripWaBtn");
    const mapsBtn = document.getElementById("grTripMapsBtn");
    if (!body || !summary || !foot) return;

    if (list.length === 0) {
      summary.style.display = "none";
      foot.style.display = "none";
      body.innerHTML = `
        <div class="trip-empty-state">
          <span class="geo-transit-eyebrow" style="justify-content:center;">HENÜZ DURAK SEÇMEDİN</span>
          <p>Beğendiğin Denizli rotalarında <strong>"Rotama Ekle"</strong> butonuna bas veya sağ alttaki <strong>Gezi Asistanı</strong>'ndan rota önerisi iste; tek tıkla planına ekleyip linkle arkadaşlarına paylaş!</p>
          <button type="button" class="geo-locate-btn" id="grTripSampleBtn" style="width:100%;">
            <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> Örnek 1 Günlük Denizli Planı Yükle
          </button>
        </div>
      `;
      body.querySelector("#grTripSampleBtn")?.addEventListener("click", () => {
        setSavedTrip(["pamukkale.html", "teleferik.html", "kaleici.html"]);
      });
      return;
    }

    const totalHours = list.reduce((sum, f) => sum + (ROUTE_DURATION_HOURS[f] || 1.5), 0);
    const uniqueLines = [];
    const seen = new Set();
    list.forEach((f) => {
      ROUTE_INTEL[f].lines.forEach((l) => {
        if (!seen.has(l.label)) {
          seen.add(l.label);
          uniqueLines.push(l);
        }
      });
    });

    summary.style.display = "flex";
    summary.innerHTML = `
      <div class="geo-metric-strip" style="margin-bottom:0;">
        <span class="geo-metric-pill"><i class="fa-solid fa-map-pin" aria-hidden="true"></i> ${list.length} Durak</span>
        <span class="geo-metric-pill"><i class="fa-regular fa-clock" aria-hidden="true"></i> Tahmini ~${totalHours.toFixed(1).replace(".0", "")} Saat</span>
      </div>
      <div class="bus-badge-row" style="margin-top:0.2rem;">${renderBusBadges(uniqueLines.slice(0, 6))}</div>
    `;

    body.innerHTML = list
      .map((f, idx) => {
        const r = ROUTE_INTEL[f];
        const num = String(idx + 1).padStart(2, "0");
        const hrs = ROUTE_DURATION_HOURS[f] || 1.5;
        return `
          <div class="trip-stop-item">
            <span class="trip-stop-num">${num}</span>
            <div>
              <a href="${f}" class="trip-stop-title">${r.name} →</a>
              <span class="trip-stop-meta">${r.lines.map((l) => l.label).join(" · ")} · ~${hrs} SAAT</span>
            </div>
            <button type="button" class="trip-stop-remove" data-remove-route="${f}" aria-label="${r.name} durağını kaldır">×</button>
          </div>
        `;
      })
      .join("");

    body.querySelectorAll("[data-remove-route]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-remove-route");
        setSavedTrip(getSavedTrip().filter((x) => x !== target));
      });
    });

    foot.style.display = "flex";
    if (waBtn) {
      waBtn.href = `https://wa.me/?text=${encodeURIComponent(buildTripShareText(list))}`;
    }
    if (mapsBtn) {
      mapsBtn.href = buildMultiStopMapsUrl(list);
    }
    try {
      window.dispatchEvent(new CustomEvent("dyg:trip-updated", { detail: { list } }));
    } catch {}
  }

  function wireTripButtons(file) {
    ensureTripDrawer();

    // Rota detay sayfası Hero meta bandına "Rotama Ekle" butonu ekle
    if (ROUTE_INTEL[file]) {
      const heroMeta = document.querySelector(".route-hero-meta");
      if (heroMeta && !heroMeta.querySelector("[data-trip-route]")) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "trip-add-btn";
        btn.setAttribute("data-trip-route", file);
        btn.setAttribute("data-cursor", "EKLE");
        btn.addEventListener("click", () => toggleTripRoute(file));
        heroMeta.appendChild(btn);
      }
    }

    // nasilgiderim.html tüm 37 kartına "Rotama Ekle" butonu ekle
    if (file === "nasilgiderim.html") {
      document.querySelectorAll(".route-card-actions").forEach((actions) => {
        if (actions.querySelector("[data-trip-route]")) return;
        const card = actions.closest("article");
        const link = card?.querySelector('a[href$=".html"]');
        const href = (link?.getAttribute("href") || "").toLowerCase();
        if (!ROUTE_INTEL[href]) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "trip-add-btn";
        btn.setAttribute("data-trip-route", href);
        btn.setAttribute("data-cursor", "EKLE");
        btn.addEventListener("click", () => toggleTripRoute(href));
        actions.appendChild(btn);
      });
    }

    syncTripUI();
  }

  // =========================================================================
  // 6. CANLI DENİZLİ HAVA DURUMU & AKILLI ROTA ÖNERİSİ (Open-Meteo · 0 TL)
  // =========================================================================
  const WEATHER_CACHE_KEY = "dyg_weather_cache_v1";

  function describeWmoWeather(code, temp) {
    let label = "Açık";
    let icon = "fa-sun";
    if (code === 0) { label = "Açık & Güneşli"; icon = "fa-sun"; }
    else if (code <= 2) { label = "Az Bulutlu"; icon = "fa-cloud-sun"; }
    else if (code === 3) { label = "Parçalı Bulutlu"; icon = "fa-cloud"; }
    else if (code >= 45 && code <= 48) { label = "Sisli"; icon = "fa-smog"; }
    else if (code >= 51 && code <= 67) { label = "Yağmurlu"; icon = "fa-cloud-rain"; }
    else if (code >= 71 && code <= 77) { label = "Karlı"; icon = "fa-snowflake"; }
    else if (code >= 80 && code <= 82) { label = "Sağanak Yağışlı"; icon = "fa-cloud-showers-heavy"; }
    else if (code >= 95) { label = "Gökgürültülü Fırtına"; icon = "fa-cloud-bolt"; }

    let tip = "Pamukkale travertenleri, Denizli Teleferik ve Seyir Tepesi için açık görüş ve ideal gezi havası.";
    let packRoutes = ["pamukkale.html", "hierapolis-antik-havuz.html", "laodikya.html", "kaleici.html"];
    let packBtn = "Günün Klasik 4 Durağını Yükle";
    if (code >= 51) {
      tip = "Yağışlı hava — kapalı alanlar olan Kaklık Mağarası, Kent Müzesi, Atatürk Müzesi ve Kaleiçi Çarşısı için harika zaman.";
      packRoutes = ["kentmuzesi.html", "atatürk.html", "hierapolis-muzesi.html", "kaklikmagrası.html"];
      packBtn = "Yağmura Uygun 4 Kapalı Durak Yükle";
    } else if (temp >= 31) {
      tip = "Hava sıcak — 1400m serin Bağbaşı Yaylası (Teleferik), Çamlık Parkı ve Güney/Sakızcılar şelaleleri ideal tercih.";
      packRoutes = ["teleferik.html", "camlik.html", "gunayselalesi.html", "sakizciler-selalesi.html"];
      packBtn = "Serin Yayla & Şelale Rotası Yükle";
    } else if (temp <= 11) {
      tip = "Hava serin — 36°C Pamukkale Antik Havuz ve 58°C Karahayıt Kırmızı Su termalleri için tam zamanı.";
      packRoutes = ["karahayit-kirmizisu.html", "hierapolis-antik-havuz.html", "kaklikmagrası.html", "kaleici.html"];
      packBtn = "Sıcak Termal Kür Rotası Yükle";
    }
    return { label, icon, tip, packRoutes, packBtn };
  }

  async function fetchDenizliWeather() {
    try {
      const cached = JSON.parse(sessionStorage.getItem(WEATHER_CACHE_KEY) || "null");
      if (cached && Date.now() - cached.ts < 15 * 60 * 1000) {
        return cached.data;
      }
    } catch {}

    try {
      const res = await fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=37.7765&longitude=29.0864&current=temperature_2m,weather_code,wind_speed_10m&timezone=Europe%2FIstanbul"
      );
      if (!res.ok) return null;
      const json = await res.json();
      const cur = json?.current;
      if (!cur || typeof cur.temperature_2m !== "number") return null;
      const data = {
        temp: Math.round(cur.temperature_2m),
        code: Number(cur.weather_code || 0),
        wind: Math.round(cur.wind_speed_10m || 0)
      };
      try {
        sessionStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
      } catch {}
      return data;
    } catch {
      return null;
    }
  }

  async function mountLiveWeather(file) {
    let targetEl = null;
    let isIvory = false;
    let position = "beforebegin";

    if (file === "index.html") {
      targetEl = document.querySelector("#rotalar .section-header-row");
      position = "beforebegin";
    } else if (file === "nasilgiderim.html") {
      targetEl = document.getElementById("curatedPackagesBar") || document.getElementById("geoHubBanner") || document.querySelector(".route-filter-bar");
      position = "beforebegin";
    } else if (ROUTE_INTEL[file]) {
      targetEl = document.querySelector("#kesif .route-quick-facts");
      position = "afterend";
      isIvory = true;
    }

    if (!targetEl || document.querySelector(".live-weather-strip")) return;

    const weather = await fetchDenizliWeather();
    if (!weather) return;

    const desc = describeWmoWeather(weather.code, weather.temp);
    const strip = document.createElement("div");
    strip.className = `live-weather-strip${isIvory ? " is-ivory" : ""}`;
    strip.innerHTML = `
      <div class="live-weather-main">
        <i class="fa-solid ${desc.icon}" style="font-size:1.25rem; color:${isIvory ? "var(--accent-bronze-light)" : "var(--accent-mineral)"};" aria-hidden="true"></i>
        <span class="live-weather-temp">${weather.temp}°C</span>
        <div class="live-weather-meta">
          <span class="live-weather-city">DENİZLİ · CANLI HAVA</span>
          <span class="live-weather-cond">${desc.label} · Rüzgâr ${weather.wind} km/s</span>
        </div>
      </div>
      <p class="live-weather-tip">${desc.tip}</p>
      <button type="button" class="live-weather-action" data-cursor="ÖNERİ">
        <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> ${desc.packBtn}
      </button>
    `;
    strip.querySelector(".live-weather-action")?.addEventListener("click", (e) => {
      const btn = e.currentTarget;
      addRoutesToTrip(desc.packRoutes, {
        replace: false,
        openDrawer: true,
        notice: `${weather.temp}°C ${desc.label} havasına uygun ${desc.packRoutes.length} durak Rotam'a eklendi!`
      });
      btn.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i> Rotama Eklendi`;
    });
    targetEl.insertAdjacentElement(position, strip);
  }

  // =========================================================================
  // 7. HAZIR KÜRATÖRLÜ GEZİ PAKETLERİ & ETKİLEŞİMLİ 37 DURAK DENİZLİ HARİTASI
  // =========================================================================
  const CURATED_PACKS = [
    {
      id: "klasik",
      kicker: "01 · 4 DURAK · ~9 SAAT",
      title: "1 Günlük Klasik Denizli",
      desc: "Travertenler, 36°C Antik Havuz, Laodikeia ve akşam Kaleiçi'nde Denizli Kebabı.",
      routes: ["pamukkale.html", "hierapolis-antik-havuz.html", "laodikya.html", "kaleici.html"]
    },
    {
      id: "termal",
      kicker: "02 · 4 DURAK · ~7 SAAT",
      title: "Şifa & Termal Kür Rotası",
      desc: "58°C Karahayıt kızıl suyu, antik termal havuz, yeraltı Kaklık ve Roma Hamamı Müzesi.",
      routes: ["karahayit-kirmizisu.html", "hierapolis-antik-havuz.html", "kaklikmagrası.html", "hierapolis-muzesi.html"]
    },
    {
      id: "doga",
      kicker: "03 · 4 DURAK · ~9 SAAT",
      title: "Doğa, Göl & Yayla Kaçamağı",
      desc: "1400m Bağbaşı Teleferik, Işıklı nilüferleri, Güney Şelalesi ve Seyir Tepesi.",
      routes: ["teleferik.html", "isikli-golu.html", "gunayselalesi.html", "seyirtepesi.html"]
    },
    {
      id: "antik",
      kicker: "04 · 4 DURAK · ~8 SAAT",
      title: "Antik Medeniyetler Tam Tur",
      desc: "Hierapolis, Laodikeia, Tripolis ve Colossae boyunca binlerce yıllık Anadolu tarihi.",
      routes: ["pamukkale.html", "laodikya.html", "tripolis.html", "colossae-antik-kenti.html"]
    }
  ];

  function mountCuratedPackages(file) {
    if (file !== "nasilgiderim.html") return;
    const anchor = document.getElementById("geoHubBanner") || document.querySelector(".route-filter-bar");
    if (!anchor || document.getElementById("curatedPackagesBar")) return;

    const wrap = document.createElement("div");
    wrap.id = "curatedPackagesBar";
    wrap.className = "curated-packs-wrap";
    wrap.innerHTML = `
      <div class="curated-packs-head">
        <span><i class="fa-solid fa-compass" aria-hidden="true"></i> HAZIR KÜRATÖRLÜ GEZİ PAKETLERİ</span>
        <small>Tek tıkla Rotam sepetine yükle veya doğrudan linkini arkadaşlarınla paylaş</small>
      </div>
      <div class="curated-packs-grid">
        ${CURATED_PACKS.map((p) => {
          const stopNames = p.routes.map((f) => ROUTE_INTEL[f]?.name.split(" ")[0] || f).join(" · ");
          return `
            <article class="curated-pack-card">
              <div>
                <span class="curated-pack-kicker">${p.kicker}</span>
                <h3>${p.title}</h3>
                <p class="curated-pack-desc">${p.desc}</p>
                <div class="curated-pack-stops">${stopNames}</div>
              </div>
              <div class="curated-pack-actions">
                <button type="button" class="curated-pack-btn" data-pack-id="${p.id}" data-cursor="YÜKLE">Rotama Yükle →</button>
                <button type="button" class="curated-pack-share" data-pack-share="${p.id}" title="Paket linkini paylaş" aria-label="${p.title} linkini paylaş" data-cursor="PAYLAŞ">
                  <i class="fa-solid fa-share-nodes" aria-hidden="true"></i>
                </button>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;
    anchor.insertAdjacentElement("beforebegin", wrap);

    wrap.addEventListener("click", (e) => {
      const loadBtn = e.target.closest?.("[data-pack-id]");
      if (loadBtn) {
        const pack = CURATED_PACKS.find((x) => x.id === loadBtn.getAttribute("data-pack-id"));
        if (!pack) return;
        addRoutesToTrip(pack.routes, {
          replace: true,
          openDrawer: true,
          notice: `"${pack.title}" (${pack.routes.length} durak) Rotam'a yüklendi!`
        });
        loadBtn.classList.add("is-done");
        loadBtn.textContent = "✓ Rotama Yüklendi";
        return;
      }
      const shareBtn = e.target.closest?.("[data-pack-share]");
      if (shareBtn) {
        const pack = CURATED_PACKS.find((x) => x.id === shareBtn.getAttribute("data-pack-share"));
        if (pack) shareTripLink(pack.routes, shareBtn);
      }
    });
  }

  let leafletPromise = null;
  function loadLeafletAssets() {
    if (window.L) return Promise.resolve(window.L);
    if (leafletPromise) return leafletPromise;
    leafletPromise = new Promise((resolve, reject) => {
      if (!document.querySelector('link[data-leaflet-css]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
        link.setAttribute("data-leaflet-css", "1");
        document.head.appendChild(link);
      }
      const script = document.createElement("script");
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
      script.async = true;
      script.onload = () => (window.L ? resolve(window.L) : reject(new Error("Leaflet yüklenemedi")));
      script.onerror = () => reject(new Error("Leaflet CDN erişilemedi"));
      document.head.appendChild(script);
    });
    return leafletPromise;
  }

  const MAP_CAT_META = {
    antik: { label: "Antik & Tarih", color: "#dc8e62" },
    merkez: { label: "Merkez & Kültür", color: "#e8dcc6" },
    doga: { label: "Doğa & Kanyon", color: "#6cc2cf" },
    magara: { label: "Mağara & Termal", color: "#d97c66" },
    yayla: { label: "Yayla & Seyir", color: "#9bc88d" }
  };

  function escapeMapHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function mountDenizliInteractiveMap(file) {
    if (file !== "nasilgiderim.html") return;
    const grid = document.getElementById("routesGrid") || document.querySelector(".dark-collection-grid");
    if (!grid || document.getElementById("denizliMapPanel")) return;

    const panel = document.createElement("section");
    panel.id = "denizliMapPanel";
    panel.className = "denizli-map-panel";
    panel.setAttribute("aria-label", "Etkileşimli Denizli 37 Rota Haritası");
    panel.innerHTML = `
      <div class="denizli-map-head">
        <div class="denizli-map-title-wrap">
          <span class="denizli-map-eyebrow"><i class="fa-solid fa-map-location-dot" aria-hidden="true"></i> CANLI DENİZLİ ROTA HARİTASI</span>
          <h3 class="denizli-map-title">37 Doğrulanmış Durağı Haritada Keşfet</h3>
        </div>
        <div class="denizli-map-legend">
          ${Object.values(MAP_CAT_META)
            .map((c) => `<span class="denizli-legend-item"><span class="denizli-legend-dot" style="background:${c.color};"></span>${c.label}</span>`)
            .join("")}
        </div>
        <div class="denizli-map-controls">
          <button type="button" class="denizli-map-ctrl-btn" id="mapLayerBtn" data-cursor="UYDU"><i class="fa-solid fa-layer-group" aria-hidden="true"></i> Uydu</button>
          <button type="button" class="denizli-map-ctrl-btn" id="mapFitBtn" data-cursor="SIĞDIR"><i class="fa-solid fa-maximize" aria-hidden="true"></i> Tümünü Sığdır</button>
          <button type="button" class="denizli-map-ctrl-btn" id="mapToggleBtn" aria-expanded="true" data-cursor="HARİTA"><i class="fa-solid fa-chevron-up" aria-hidden="true"></i> Gizle</button>
        </div>
      </div>
      <div class="denizli-map-canvas-wrap">
        <div id="denizliLeafletMap"></div>
      </div>
      <div class="denizli-map-status">
        <span id="denizliMapCount">HARİTA YÜKLENİYOR · 37 DURAK</span>
        <span>PİNLERE TIKLAYIP DETAY GÖR VEYA TEK TIKLA ROTAM'A EKLE</span>
      </div>
    `;
    grid.insertAdjacentElement("beforebegin", panel);

    const canvas = panel.querySelector("#denizliLeafletMap");
    const countEl = panel.querySelector("#denizliMapCount");
    const layerBtn = panel.querySelector("#mapLayerBtn");
    const toggleBtn = panel.querySelector("#mapToggleBtn");
    const fitBtn = panel.querySelector("#mapFitBtn");

    const entries = Array.from(grid.querySelectorAll("article.route-archive-card"))
      .map((card) => {
        const href = (card.querySelector('a[href$=".html"]')?.getAttribute("href") || "").toLowerCase();
        const route = ROUTE_INTEL[href];
        if (!route) return null;
        return {
          file: href,
          cat: card.getAttribute("data-cat") || "antik",
          img: card.querySelector("img")?.getAttribute("src") || route.secondImg || "img/pamukkale_new.webp",
          kicker: (card.querySelector(".arch-card-kicker")?.textContent || "").trim(),
          title: (card.querySelector("h3")?.textContent || route.name).trim(),
          transit: route.lines.map((l) => l.label).join(" · "),
          lat: route.lat,
          lng: route.lng,
          card
        };
      })
      .filter(Boolean);

    let map = null;
    const markers = new Map();

    const makeIcon = (cat, inTrip) => {
      const color = (MAP_CAT_META[cat] || MAP_CAT_META.antik).color;
      return window.L.divIcon({
        className: "denizli-map-pin-icon",
        iconSize: [inTrip ? 20 : 16, inTrip ? 20 : 16],
        iconAnchor: [inTrip ? 10 : 8, inTrip ? 10 : 8],
        popupAnchor: [0, -10],
        html: `<span class="denizli-pin${inTrip ? " is-in-trip" : ""}" style="background:${color};"></span>`
      });
    };

    const buildPopupHtml = (entry) => {
      const saved = getSavedTrip().includes(entry.file);
      return `
        <img class="denizli-popup-img" src="${escapeMapHtml(entry.img)}" alt="${escapeMapHtml(entry.title)}" />
        <div class="denizli-popup-body">
          <span class="denizli-popup-kicker">${escapeMapHtml(entry.kicker || (MAP_CAT_META[entry.cat]?.label || "DENİZLİ ROTASI"))}</span>
          <h4 class="denizli-popup-title">${escapeMapHtml(entry.title)}</h4>
          <span class="denizli-popup-transit">${escapeMapHtml(entry.transit)}</span>
          <div class="denizli-popup-actions">
            <a href="${escapeMapHtml(entry.file)}" class="denizli-popup-link">Detay →</a>
            <button type="button" class="denizli-popup-trip${saved ? " is-saved" : ""}" data-map-trip="${escapeMapHtml(entry.file)}">
              ${saved ? "✓ Rotamda" : "+ Rotam"}
            </button>
          </div>
        </div>
      `;
    };

    const syncMarkersWithCards = () => {
      if (!map) return;
      const savedList = getSavedTrip();
      let visibleCount = 0;
      const visibleLatLngs = [];

      entries.forEach((entry) => {
        const m = markers.get(entry.file);
        if (!m) return;
        const isVisible = entry.card.style.display !== "none";
        m.setIcon(makeIcon(entry.cat, savedList.includes(entry.file)));
        if (isVisible) {
          if (!map.hasLayer(m)) m.addTo(map);
          visibleCount++;
          visibleLatLngs.push([entry.lat, entry.lng]);
        } else if (map.hasLayer(m)) {
          map.removeLayer(m);
        }
      });

      if (countEl) countEl.textContent = `${visibleCount} DURAK HARİTADA GÖSTERİLİYOR`;
      return visibleLatLngs;
    };

    loadLeafletAssets()
      .then((L) => {
        if (!canvas || map) return;
        map = L.map(canvas, { scrollWheelZoom: false, zoomControl: true, zoomSnap: 0.25 }).setView([37.78, 29.15], 9.25);
        const streetLayer = L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
          {
            attribution: "Tiles &copy; Esri — Denizli Rota Haritası",
            maxZoom: 18
          }
        );
        const satelliteLayer = L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          {
            attribution: "Imagery &copy; Esri",
            maxZoom: 18
          }
        );
        streetLayer.addTo(map);
        let isSatellite = false;
        layerBtn?.addEventListener("click", () => {
          isSatellite = !isSatellite;
          if (isSatellite) {
            map.removeLayer(streetLayer);
            satelliteLayer.addTo(map);
            layerBtn.innerHTML = `<i class="fa-solid fa-map" aria-hidden="true"></i> Yol Haritası`;
          } else {
            map.removeLayer(satelliteLayer);
            streetLayer.addTo(map);
            layerBtn.innerHTML = `<i class="fa-solid fa-layer-group" aria-hidden="true"></i> Uydu`;
          }
        });

        const savedSet = new Set(getSavedTrip());
        entries.forEach((entry) => {
          const marker = L.marker([entry.lat, entry.lng], {
            icon: makeIcon(entry.cat, savedSet.has(entry.file)),
            title: entry.title
          });
          marker.bindPopup(() => buildPopupHtml(entry), { maxWidth: 260 });
          marker.addTo(map);
          markers.set(entry.file, marker);
        });

        const coords = syncMarkersWithCards();
        if (coords && coords.length > 1) {
          map.fitBounds(coords, { padding: [18, 18] });
        }

        map.on("popupopen", (ev) => {
          const popupEl = ev.popup?.getElement();
          const btn = popupEl?.querySelector("[data-map-trip]");
          if (!btn || btn.dataset.bound) return;
          btn.dataset.bound = "1";
          btn.addEventListener("click", () => {
            const target = btn.getAttribute("data-map-trip");
            if (!target) return;
            toggleTripRoute(target);
            const isNowSaved = getSavedTrip().includes(target);
            btn.classList.toggle("is-saved", isNowSaved);
            btn.textContent = isNowSaved ? "✓ Rotamda" : "+ Rotam";
          });
        });

        document.querySelectorAll(".filter-pill").forEach((pill) => {
          pill.addEventListener("click", () => requestAnimationFrame(syncMarkersWithCards));
        });
        document.getElementById("routeSearch")?.addEventListener("input", () => requestAnimationFrame(syncMarkersWithCards));
        window.addEventListener("dyg:trip-updated", () => requestAnimationFrame(syncMarkersWithCards));
      })
      .catch(() => {
        if (canvas) {
          canvas.innerHTML = `<div class="denizli-map-offline-fallback"><i class="fa-solid fa-wifi" style="font-size:1.35rem; color:var(--accent-mineral);" aria-hidden="true"></i><span>Çevrimdışı moddasınız — canlı harita internet bağlantısı gerektirir; alttaki 37 rota kartını ve <strong>Rotam</strong> planınızı çevrimdışı kullanmaya devam edebilirsiniz.</span></div>`;
        }
        if (countEl) countEl.textContent = "ÇEVRİMDIŞI MOD · LİSTE AKTİF";
      });

    fitBtn?.addEventListener("click", () => {
      if (!map) return;
      const coords = syncMarkersWithCards();
      if (coords && coords.length) {
        map.fitBounds(coords, { padding: [18, 18], animate: true });
      }
    });

    toggleBtn?.addEventListener("click", () => {
      const collapsed = panel.classList.toggle("is-collapsed");
      toggleBtn.setAttribute("aria-expanded", String(!collapsed));
      toggleBtn.innerHTML = collapsed
        ? `<i class="fa-solid fa-chevron-down" aria-hidden="true"></i> Haritayı Aç`
        : `<i class="fa-solid fa-chevron-up" aria-hidden="true"></i> Gizle`;
      if (!collapsed && map) {
        setTimeout(() => map.invalidateSize(), 60);
      }
    });
  }

  function hydrateSharedTripFromUrl() {
    try {
      const rawParam = new URLSearchParams(window.location.search).get("rotam");
      if (!rawParam) return;
      const matched = Array.from(
        new Set(rawParam.split(",").map((s) => shareSlugToFile(s)).filter(Boolean))
      );
      if (!matched.length) return;
      activeTripNotice = `Arkadaşından paylaşılan ${matched.length} duraklık Denizli rotası yüklendi!`;
      try {
        localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(matched));
      } catch {}
      syncTripUI();
      setTimeout(() => openTripDrawer(), 380);
    } catch {}
  }

  function init() {
    const file = getCurrentFile();
    enhanceRouteDetailPage(file);
    enhanceNasilGiderimHub(file);
    mountCuratedPackages(file);
    mountDenizliInteractiveMap(file);
    wireTripButtons(file);
    hydrateSharedTripFromUrl();
    mountLiveWeather(file);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
