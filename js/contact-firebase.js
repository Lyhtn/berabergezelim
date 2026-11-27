// js/contact-firebase.js — İletişim Formunu Firestore'a Kaydeder
import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { db } from "./firebase-config.js?v=20261136";

const ALLOWED_TOPICS = new Set([
  "Rota Önerisi",
  "Otobüs / Ulaşım Güncellemesi",
  "İş Birliği / Sponsorluk",
  "Genel Soru"
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setStatus(el, text, kind = "info") {
  if (!el) return;
  el.textContent = text;
  if (kind === "error") {
    el.style.color = "var(--accent-poppy)";
  } else if (kind === "ok") {
    el.style.color = "var(--accent-ok)";
  } else {
    el.style.color = "var(--accent-bronze-light)";
  }
}

function initContactForm() {
  const form = document.getElementById("contactForm");
  const statusEl = document.getElementById("contactFormStatus");
  if (!form || !statusEl) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const defaultBtnText = submitBtn ? submitBtn.textContent : "Mesajı Gönder →";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const honeypot = (document.getElementById("cWebsite")?.value || "").trim();
    const name = (document.getElementById("cName")?.value || "").trim();
    const email = (document.getElementById("cEmail")?.value || "").trim();
    const rawTopic = (document.getElementById("cTopic")?.value || "Genel Soru").trim();
    const topic = ALLOWED_TOPICS.has(rawTopic) ? rawTopic : "Genel Soru";
    const message = (document.getElementById("cMessage")?.value || "").trim();

    if (honeypot) {
      form.reset();
      setStatus(statusEl, "Mesajınız alındı.", "ok");
      return;
    }

    if (name.length < 2 || name.length > 100) {
      setStatus(statusEl, "Lütfen geçerli bir ad soyad girin (en az 2 karakter).", "error");
      return;
    }

    if (!EMAIL_RE.test(email) || email.length > 120) {
      setStatus(statusEl, "Lütfen geçerli bir e-posta adresi girin.", "error");
      return;
    }

    if (message.length < 5 || message.length > 2500) {
      setStatus(statusEl, "Lütfen en az 5 karakterlik bir mesaj yazın (en fazla 2500 karakter).", "error");
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Gönderiliyor...";
    }
    setStatus(statusEl, "Mesajınız iletiliyor...", "info");

    try {
      await addDoc(collection(db, "contact_messages"), {
        name,
        email,
        topic,
        message,
        status: "new",
        sourcePage: "iletisim.html",
        createdAt: serverTimestamp()
      });

      setStatus(
        statusEl,
        `Teşekkürler ${name}! Mesajınız yönetim panelimize başarıyla iletildi.`,
        "ok"
      );
      form.reset();
    } catch (err) {
      console.error("İletişim formu gönderim hatası:", err);
      statusEl.style.color = "var(--accent-poppy)";
      statusEl.innerHTML =
        'Mesaj gönderilirken geçici bir bağlantı sorunu oluştu. Doğrudan <a href="mailto:bugraakbugra@hotmail.com" style="text-decoration:underline;color:inherit;">bugraakbugra@hotmail.com</a> adresine yazabilirsiniz.';
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultBtnText;
      }
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initContactForm);
} else {
  initContactForm();
}
