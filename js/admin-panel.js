// js/admin-panel.js — Korumalı İletişim Mesajları Yönetim Paneli
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { auth, db, ADMIN_EMAIL } from "./firebase-config.js?v=20261136";

const STATUS_LABELS = {
  new: "Yeni",
  read: "Okundu",
  replied: "Yanıtlandı",
  archived: "Arşiv"
};

let allMessages = [];
let activeStatusFilter = "all";
let activeTopicFilter = "all";
let searchTerm = "";

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDateTR(ts) {
  if (!ts) return "Az önce";
  try {
    const d = typeof ts.toDate === "function" ? ts.toDate() : new Date(ts);
    return new Intl.DateTimeFormat("tr-TR", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(d);
  } catch {
    return "Tarih yok";
  }
}

function translateAuthError(code) {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "E-posta veya şifre hatalı.";
    case "auth/invalid-email":
      return "Geçerli bir e-posta adresi girin.";
    case "auth/too-many-requests":
      return "Çok fazla başarısız deneme yapıldı. Lütfen biraz bekleyin.";
    case "auth/weak-password":
      return "Yeni şifre çok zayıf. En az 8 karakterli güçlü bir şifre seçin.";
    case "auth/requires-recent-login":
      return "Güvenlik için lütfen mevcut şifrenizle tekrar giriş yapın.";
    case "auth/network-request-failed":
      return "Ağ bağlantısı kurulamadı. İnternetinizi kontrol edin.";
    default:
      return "Giriş yapılamadı. Bilgilerinizi kontrol edip tekrar deneyin.";
  }
}

function setLoginStatus(msg, isError = true) {
  const el = document.getElementById("admLoginStatus");
  if (!el) return;
  el.textContent = msg;
  el.className = `adm-status-msg ${isError ? "is-error" : "is-ok"}`;
}

function setBoardStatus(msg, isError = false) {
  const el = document.getElementById("admBoardStatus");
  if (!el) return;
  el.textContent = msg;
  el.className = `adm-status-msg ${isError ? "is-error" : "is-ok"}`;
}

function updateKPIs() {
  const total = allMessages.length;
  const unread = allMessages.filter((m) => (m.status || "new") === "new").length;
  const replied = allMessages.filter((m) => m.status === "replied").length;
  const routeSuggestions = allMessages.filter((m) => m.topic === "Rota Önerisi").length;

  const setTxt = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(v);
  };
  setTxt("kpiTotal", total);
  setTxt("kpiNew", unread);
  setTxt("kpiReplied", replied);
  setTxt("kpiRoutes", routeSuggestions);
}

function getFilteredMessages() {
  const q = searchTerm.trim().toLowerCase();
  return allMessages.filter((m) => {
    const st = m.status || "new";
    if (activeStatusFilter !== "all" && st !== activeStatusFilter) return false;
    if (activeTopicFilter !== "all" && m.topic !== activeTopicFilter) return false;
    if (q) {
      const haystack = `${m.name} ${m.email} ${m.topic} ${m.message} ${m.adminNote || ""}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

function renderMessages() {
  const listEl = document.getElementById("admMessageList");
  if (!listEl) return;

  updateKPIs();
  const filtered = getFilteredMessages();

  if (!filtered.length) {
    listEl.innerHTML = `<div class="adm-empty">Seçili filtrelere uyan mesaj bulunamadı.</div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((m) => {
      const st = STATUS_LABELS[m.status] ? m.status : "new";
      const badgeLabel = STATUS_LABELS[st] || "Yeni";
      const mailSubject = encodeURIComponent(`Re: ${m.topic || "İletişim"} — Denizli'yi Geziyoruz`);
      return `
        <article class="adm-msg-card is-${st}" data-doc-id="${escapeHtml(m.id)}">
          <div class="adm-msg-head">
            <div class="adm-msg-badges">
              <span class="adm-badge is-${st}">${badgeLabel}</span>
              <span class="adm-topic-tag">${escapeHtml(m.topic || "Genel Soru")}</span>
            </div>
            <span class="adm-msg-date">${escapeHtml(formatDateTR(m.createdAt))}</span>
          </div>

          <div class="adm-sender-row">
            <span class="adm-sender-name">${escapeHtml(m.name)}</span>
            <a class="adm-sender-email" href="mailto:${escapeHtml(m.email)}?subject=${mailSubject}">
              ${escapeHtml(m.email)}
            </a>
          </div>

          <p class="adm-msg-body">${escapeHtml(m.message)}</p>

          <div class="adm-note-row">
            <input
              type="text"
              class="adm-note-input"
              maxlength="1000"
              placeholder="Yönetici notu ekle (yalnızca admin görür)..."
              value="${escapeHtml(m.adminNote || "")}"
              aria-label="Yönetici notu"
            />
            <button type="button" class="adm-act-btn is-teal" data-action="save-note">
              <i class="fa-solid fa-floppy-disk" aria-hidden="true"></i> Notu Kaydet
            </button>
          </div>

          <div class="adm-msg-actions">
            <div class="adm-action-group">
              <a class="adm-act-btn is-teal" href="mailto:${escapeHtml(m.email)}?subject=${mailSubject}">
                <i class="fa-solid fa-reply" aria-hidden="true"></i> Yanıtla
              </a>
              ${st !== "read" ? `<button type="button" class="adm-act-btn" data-action="status" data-next="read"><i class="fa-regular fa-eye" aria-hidden="true"></i> Okundu</button>` : ""}
              ${st !== "replied" ? `<button type="button" class="adm-act-btn" data-action="status" data-next="replied"><i class="fa-solid fa-check" aria-hidden="true"></i> Yanıtlandı</button>` : ""}
              ${st !== "archived" ? `<button type="button" class="adm-act-btn" data-action="status" data-next="archived"><i class="fa-solid fa-box-archive" aria-hidden="true"></i> Arşivle</button>` : `<button type="button" class="adm-act-btn" data-action="status" data-next="new">Tekrar Aç</button>`}
            </div>
            <button type="button" class="adm-act-btn is-danger" data-action="delete">
              <i class="fa-regular fa-trash-can" aria-hidden="true"></i> Sil
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

async function fetchMessages() {
  const refreshBtn = document.getElementById("admRefreshBtn");
  if (refreshBtn) refreshBtn.disabled = true;
  setBoardStatus("Mesajlar yükleniyor...", false);

  try {
    const q = query(collection(db, "contact_messages"), orderBy("createdAt", "desc"), limit(100));
    const snap = await getDocs(q);
    allMessages = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderMessages();
    setBoardStatus(`Son güncelleme: ${formatDateTR(new Date())} (${allMessages.length} kayıt)`, false);
  } catch (err) {
    console.error("Mesajlar yüklenemedi:", err);
    setBoardStatus("Mesajlar yüklenemedi: yetki veya bağlantı hatası.", true);
  } finally {
    if (refreshBtn) refreshBtn.disabled = false;
  }
}

function wireEvents() {
  const loginForm = document.getElementById("admLoginForm");
  const emailInput = document.getElementById("admEmail");
  const passInput = document.getElementById("admPassword");
  const passToggle = document.getElementById("admPassToggle");
  const resetLink = document.getElementById("admResetPassBtn");
  const loginBtn = document.getElementById("admLoginBtn");

  passToggle?.addEventListener("click", () => {
    if (!passInput) return;
    const isPass = passInput.type === "password";
    passInput.type = isPass ? "text" : "password";
    passToggle.innerHTML = isPass
      ? '<i class="fa-regular fa-eye-slash" aria-hidden="true"></i>'
      : '<i class="fa-regular fa-eye" aria-hidden="true"></i>';
  });

  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = (emailInput?.value || "").trim();
    const pass = passInput?.value || "";
    if (!email || !pass) {
      setLoginStatus("E-posta ve şifre alanlarını doldurun.", true);
      return;
    }
    if (loginBtn) loginBtn.disabled = true;
    setLoginStatus("Giriş yapılıyor...", false);
    try {
      await signInWithEmailAndPassword(auth, email, pass);
      passInput.value = "";
    } catch (err) {
      setLoginStatus(translateAuthError(err?.code), true);
    } finally {
      if (loginBtn) loginBtn.disabled = false;
    }
  });

  resetLink?.addEventListener("click", async () => {
    const email = (emailInput?.value || ADMIN_EMAIL).trim();
    try {
      await sendPasswordResetEmail(auth, email);
      setLoginStatus(`Şifre sıfırlama bağlantısı ${email} adresine gönderildi.`, false);
    } catch (err) {
      setLoginStatus(translateAuthError(err?.code), true);
    }
  });

  document.getElementById("admLogoutBtn")?.addEventListener("click", () => signOut(auth));
  document.getElementById("admRefreshBtn")?.addEventListener("click", fetchMessages);

  const passPanel = document.getElementById("admPassPanel");
  const passToggleBtn = document.getElementById("admPassTogglePanelBtn");
  const passCancelBtn = document.getElementById("admCancelPassBtn");
  const passForm = document.getElementById("admPassForm");
  const passStatus = document.getElementById("admPassStatus");
  const savePassBtn = document.getElementById("admSavePassBtn");

  const setPassStatus = (msg, isError = false) => {
    if (!passStatus) return;
    passStatus.textContent = msg;
    passStatus.className = `adm-status-msg ${isError ? "is-error" : "is-ok"}`;
  };

  passToggleBtn?.addEventListener("click", () => {
    if (!passPanel) return;
    const willOpen = passPanel.classList.contains("adm-hidden");
    passPanel.classList.toggle("adm-hidden", !willOpen);
    if (willOpen) {
      setPassStatus("", false);
      document.getElementById("admCurPass")?.focus();
    }
  });

  passCancelBtn?.addEventListener("click", () => {
    passPanel?.classList.add("adm-hidden");
    passForm?.reset();
    setPassStatus("", false);
  });

  passForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user || !user.email) return;

    const curPass = document.getElementById("admCurPass")?.value || "";
    const newPass = document.getElementById("admNewPass")?.value || "";
    const confirmPass = document.getElementById("admNewPassConfirm")?.value || "";

    if (!curPass || !newPass || !confirmPass) {
      setPassStatus("Tüm şifre alanlarını doldurun.", true);
      return;
    }
    if (newPass.length < 8) {
      setPassStatus("Yeni şifre en az 8 karakter olmalıdır.", true);
      return;
    }
    if (newPass !== confirmPass) {
      setPassStatus("Yeni şifreler birbiriyle eşleşmiyor.", true);
      return;
    }
    if (newPass === curPass) {
      setPassStatus("Yeni şifre mevcut şifrenizden farklı olmalıdır.", true);
      return;
    }

    if (savePassBtn) savePassBtn.disabled = true;
    setPassStatus("Şifre güncelleniyor...", false);
    try {
      const cred = EmailAuthProvider.credential(user.email, curPass);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, newPass);
      passForm.reset();
      setPassStatus("Şifreniz başarıyla güncellendi!", false);
    } catch (err) {
      setPassStatus(translateAuthError(err?.code), true);
    } finally {
      if (savePassBtn) savePassBtn.disabled = false;
    }
  });

  document.querySelectorAll(".adm-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeStatusFilter = tab.getAttribute("data-status") || "all";
      document.querySelectorAll(".adm-tab").forEach((t) => t.classList.toggle("is-active", t === tab));
      renderMessages();
    });
  });

  document.getElementById("admTopicFilter")?.addEventListener("change", (e) => {
    activeTopicFilter = e.target.value || "all";
    renderMessages();
  });

  document.getElementById("admSearchInput")?.addEventListener("input", (e) => {
    searchTerm = e.target.value || "";
    renderMessages();
  });

  document.getElementById("admMessageList")?.addEventListener("click", async (e) => {
    const btn = e.target.closest?.("[data-action]");
    if (!btn) return;
    const card = btn.closest(".adm-msg-card");
    const docId = card?.getAttribute("data-doc-id");
    if (!docId) return;

    const action = btn.getAttribute("data-action");
    const item = allMessages.find((m) => m.id === docId);

    if (action === "status") {
      const nextStatus = btn.getAttribute("data-next");
      if (!nextStatus) return;
      btn.disabled = true;
      try {
        await updateDoc(doc(db, "contact_messages", docId), {
          status: nextStatus,
          updatedAt: serverTimestamp()
        });
        if (item) item.status = nextStatus;
        renderMessages();
        setBoardStatus(`Mesaj durumu "${STATUS_LABELS[nextStatus]}" olarak güncellendi.`);
      } catch {
        setBoardStatus("Durum güncellenemedi.", true);
      } finally {
        btn.disabled = false;
      }
      return;
    }

    if (action === "save-note") {
      const note = (card.querySelector(".adm-note-input")?.value || "").trim().slice(0, 1000);
      btn.disabled = true;
      try {
        await updateDoc(doc(db, "contact_messages", docId), {
          adminNote: note,
          updatedAt: serverTimestamp()
        });
        if (item) item.adminNote = note;
        btn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Kaydedildi';
        setTimeout(() => {
          btn.innerHTML = '<i class="fa-solid fa-floppy-disk" aria-hidden="true"></i> Notu Kaydet';
        }, 1800);
      } catch {
        setBoardStatus("Yönetici notu kaydedilemedi.", true);
      } finally {
        btn.disabled = false;
      }
      return;
    }

    if (action === "delete") {
      if (!btn.dataset.confirmed) {
        btn.dataset.confirmed = "1";
        btn.textContent = "Emin misin? Tekrar Tıkla";
        setTimeout(() => {
          if (btn.isConnected) {
            delete btn.dataset.confirmed;
            btn.innerHTML = '<i class="fa-regular fa-trash-can" aria-hidden="true"></i> Sil';
          }
        }, 3500);
        return;
      }
      btn.disabled = true;
      try {
        await deleteDoc(doc(db, "contact_messages", docId));
        allMessages = allMessages.filter((m) => m.id !== docId);
        renderMessages();
        setBoardStatus("Mesaj kalıcı olarak silindi.");
      } catch {
        setBoardStatus("Mesaj silinemedi.", true);
      } finally {
        btn.disabled = false;
      }
    }
  });
}

function initAdminPanel() {
  wireEvents();

  const loginShell = document.getElementById("admLoginShell");
  const dashShell = document.getElementById("admDashboardShell");
  const userPill = document.getElementById("admUserPill");

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      loginShell?.classList.remove("adm-hidden");
      dashShell?.classList.add("adm-hidden");
      return;
    }

    if ((user.email || "").toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      setLoginStatus("Bu hesap yönetim paneli için yetkili değil.", true);
      await signOut(auth);
      return;
    }

    if (userPill) userPill.textContent = user.email;
    loginShell?.classList.add("adm-hidden");
    dashShell?.classList.remove("adm-hidden");
    setLoginStatus("", false);
    fetchMessages();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAdminPanel);
} else {
  initAdminPanel();
}
