"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [tab, setTab] = useState("chat");
  const [authed, setAuthed] = useState(false);
  const [passInput, setPassInput] = useState("");
  const [savedPass, setSavedPass] = useState("1234");
  const [bizName, setBizName] = useState("Adana Özel Diş Polikliniği");
  const [messages, setMessages] = useState([{ role: "bot", text: "Merhaba, hoş geldiniz! Ben Dardan AI asistanınız. Randevu almak veya bilgi edinmek için nasıl yardımcı olabilirim?" }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [appointments, setAppointments] = useState<any[]>([]);

  useEffect(() => {
    const p = localStorage.getItem("dardan_pass");
    const b = localStorage.getItem("dardan_biz");
    if (p) setSavedPass(p);
    if (b) setBizName(b);
    loadAppointments();
  }, []);

  async function loadAppointments() {
    try {
      const res = await fetch("/api/appointments");
      const data = await res.json();
      setAppointments(data.appointments || []);
    } catch {}
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, businessName: bizName }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "bot", text: data.reply || "Randevu talebiniz alındı." }]);
      loadAppointments();
    } catch {
      setMessages((prev) => [...prev, { role: "bot", text: "Bağlantı hatası oluştu, tekrar deneyin." }]);
    }
    setLoading(false);
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (passInput === savedPass) { setAuthed(true); setPassInput(""); loadAppointments(); }
    else { alert("Hatalı şifre!"); }
  }

  function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    localStorage.setItem("dardan_pass", savedPass);
    localStorage.setItem("dardan_biz", bizName);
    alert("Ayarlar kaydedildi!");
  }

  return (
    <div style={{ minHeight: "100vh", background: "radial-gradient(circle at top, #3b0764 0%, #140826 50%, #07030f 100%)", color: "#f5f3ff", padding: "24px 16px" }}>
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <div style={{ background: "rgba(30, 16, 53, 0.85)", border: "1px solid rgba(168, 85, 247, 0.35)", borderRadius: 20, padding: 24, marginBottom: 20, boxShadow: "0 10px 40px rgba(126, 34, 206, 0.25)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div>
              <span style={{ background: "rgba(168, 85, 247, 0.2)", color: "#d8b4fe", padding: "4px 12px", borderRadius: 999, fontSize: 12, fontWeight: 600 }}>✨ Dardan AI Asistan • 7/24 Aktif</span>
              <h1 style={{ fontSize: 26, fontWeight: 800, marginTop: 8, color: "#fff" }}>{bizName}</h1>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button onClick={() => setTab("chat")} style={{ padding: "10px 16px", borderRadius: 12, border: "none", cursor: "pointer", fontWeight: 600, background: tab === "chat" ? "linear-gradient(135deg, #9333ea, #6b21a8)" : "rgba(255,255,255,0.08)", color: "#fff" }}>💬 Müşteri Asistanı</button>
              <button onClick={() => setTab("admin")} style={{ padding: "10px 16px", borderRadius: 12, border: "none", cursor: "pointer", fontWeight: 600, background: tab === "admin" ? "linear-gradient(135deg, #9333ea, #6b21a8)" : "rgba(255,255,255,0.08)", color: "#fff" }}>🔒 İşletme Paneli</button>
              {authed && <button onClick={() => setTab("settings")} style={{ padding: "10px 16px", borderRadius: 12, border: "none", cursor: "pointer", fontWeight: 600, background: tab === "settings" ? "linear-gradient(135deg, #9333ea, #6b21a8)" : "rgba(255,255,255,0.08)", color: "#fff" }}>⚙️ Ayarlar</button>}
            </div>
          </div>
        </div>
        {tab === "chat" && (
          <div style={{ background: "rgba(24, 12, 46, 0.9)", border: "1px solid rgba(168, 85, 247, 0.3)", borderRadius: 20, padding: 20 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, maxHeight: 380, overflowY: "auto", marginBottom: 16 }}>
              {messages.map((m, i) => (
                <div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "80%", padding: "12px 16px", borderRadius: 16, background: m.role === "user" ? "linear-gradient(135deg, #9333ea, #7e22ce)" : "rgba(255,255,255,0.07)", color: "#fff" }}>{m.text}</div>
              ))}
              {loading && <div style={{ color: "#c084fc" }}>Asistan yazıyor...</div>}
            </div>
            <form onSubmit={sendMessage} style={{ display: "flex", gap: 10 }}>
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Merhaba, randevu almak istiyorum..." style={{ flex: 1, padding: "14px 16px", borderRadius: 14, border: "1px solid rgba(168, 85, 247, 0.4)", background: "rgba(9, 5, 20, 0.8)", color: "#fff", outline: "none" }} />
              <button type="submit" style={{ padding: "14px 24px", borderRadius: 14, border: "none", background: "linear-gradient(135deg, #a855f7, #7e22ce)", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Gönder</button>
            </form>
          </div>
        )}
        {tab === "admin" && !authed && (
          <form onSubmit={handleLogin} style={{ background: "rgba(24, 12, 46, 0.9)", border: "1px solid rgba(168, 85, 247, 0.3)", borderRadius: 20, padding: 28, maxWidth: 420, margin: "0 auto" }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>🔒 İşletme Girişi</h2>
            <input type="password" value={passInput} onChange={(e) => setPassInput(e.target.value)} placeholder="Yönetici Şifresi" style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: "1px solid rgba(168, 85, 247, 0.4)", background: "rgba(9, 5, 20, 0.8)", color: "#fff", marginBottom: 14 }} />
            <button type="submit" style={{ width: "100%", padding: "12px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #a855f7, #7e22ce)", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Giriş Yap</button>
          </form>
        )}
        {tab === "admin" && authed && (
          <div style={{ background: "rgba(24, 12, 46, 0.9)", border: "1px solid rgba(168, 85, 247, 0.3)", borderRadius: 20, padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>📅 Canlı Randevu & Onay Kuyruğu</h2>
              <button onClick={loadAppointments} style={{ padding: "8px 14px", borderRadius: 10, border: "1px solid rgba(168,85,247,0.4)", background: "rgba(168,85,247,0.15)", color: "#e9d5ff", cursor: "pointer" }}>Yenile</button>
            </div>
            {appointments.length === 0 ? <p style={{ color: "#c4b5fd" }}>Henüz aktif randevu yok.</p> : appointments.map((a) => (
              <div key={a.id} style={{ padding: 14, borderRadius: 14, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(168,85,247,0.25)", marginBottom: 10 }}>
                <div style={{ fontWeight: 700 }}>{a.customer_name || "Müşteri"} — {a.service || "Randevu"}</div>
                <div style={{ fontSize: 13, color: "#c4b5fd" }}>{a.appointment_at} • Durum: {a.status}</div>
              </div>
            ))}
          </div>
        )}
        {tab === "settings" && authed && (
          <form onSubmit={saveSettings} style={{ background: "rgba(24, 12, 46, 0.9)", border: "1px solid rgba(168, 85, 247, 0.3)", borderRadius: 20, padding: 24 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>⚙️ İşletme & Şifre Ayarları</h2>
            <input value={bizName} onChange={(e) => setBizName(e.target.value)} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1px solid rgba(168,85,247,0.4)", background: "rgba(9,5,20,0.8)", color: "#fff", marginBottom: 14 }} />
            <input value={savedPass} onChange={(e) => setSavedPass(e.target.value)} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1px solid rgba(168,85,247,0.4)", background: "rgba(9,5,20,0.8)", color: "#fff", marginBottom: 16 }} />
            <button type="submit" style={{ padding: "12px 24px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #a855f7, #7e22ce)", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Kaydet</button>
          </form>
        )}
      </div>
    </div>
  );
}