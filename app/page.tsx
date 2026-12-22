"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [sector, setSector] = useState("Diş Kliniği");
  const [tab, setTab] = useState("chat");
  const [authed, setAuthed] = useState(false);
  const [passInput, setPassInput] = useState("");
  const [savedPass, setSavedPass] = useState("1234");
  const [messages, setMessages] = useState([
    { from: "ai", text: "Merhaba, Dardan AI Asistan sistemine hoş geldiniz. Randevu veya bilgi için nasıl yardımcı olabilirim?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [appointments, setAppointments] = useState<any[]>([]);

  useEffect(() => {
    const p = localStorage.getItem("dardan_pass");
    if (p) setSavedPass(p);
    loadAppointments();
  }, []);

  async function loadAppointments() {
    try {
      const res = await fetch("/api/appointments");
      const data = await res.json();
      setAppointments(data.appointments || []);
    } catch {}
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { from: "user", text }]);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, sector }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { from: "ai", text: data.reply || "Randevu talebiniz alındı." }]);
      loadAppointments();
    } catch {
      setMessages((prev) => [...prev, { from: "ai", text: "Bağlantı hatası oluştu, tekrar deneyin." }]);
    }
    setLoading(false);
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (passInput === savedPass) { setAuthed(true); setPassInput(""); loadAppointments(); }
    else { alert("Hatalı şifre!"); }
  }

  return (
    <div style={{ minHeight: "100vh", background: "radial-gradient(circle at top center, #1e1b4b 0%, #0b1120 45%, #060913 100%)", color: "#f8fafc", padding: "28px 16px", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        {/* Üst Çubuk */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
          <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.5px" }}>
            <span style={{ color: "#ffffff" }}>Dardan AI </span>
            <span style={{ color: "#818cf8" }}>Business</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <select value={sector} onChange={(e) => setSector(e.target.value)} style={{ background: "#1e293b", color: "#f8fafc", border: "1px solid #334155", borderRadius: 10, padding: "8px 14px", fontSize: 14, fontWeight: 600, cursor: "pointer", outline: "none" }}>
              <option value="Diş Kliniği">Diş Kliniği</option>
              <option value="Güzellik Merkezi">Güzellik Merkezi</option>
              <option value="Kuaför & Berber">Kuaför & Berber</option>
              <option value="Oto Servis">Oto Servis</option>
              <option value="Restoran & Kafe">Restoran & Kafe</option>
            </select>
            <button onClick={() => setTab(tab === "chat" ? "admin" : "chat")} style={{ background: "rgba(99, 102, 241, 0.18)", color: "#a5b4fc", border: "1px solid rgba(99, 102, 241, 0.35)", borderRadius: 10, padding: "8px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              {tab === "chat" ? "🔒 İşletme Paneli" : "💬 Asistana Dön"}
            </button>
          </div>
        </div>

        {/* Ana Cam Kart */}
        {tab === "chat" ? (
          <div style={{ background: "rgba(15, 23, 42, 0.78)", border: "1px solid rgba(99, 102, 241, 0.25)", borderRadius: 18, padding: 24, boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55)", backdropFilter: "blur(12px)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, fontSize: 13, fontWeight: 600, color: "#34d399" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#34d399", display: "inline-block" }}></span>
              <span>Canlı Asistan ({sector}) • Dardan AI Cloud 7/24</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14, minHeight: 340, maxHeight: 420, overflowY: "auto", marginBottom: 20, paddingRight: 4 }}>
              {messages.map((m, i) => (
                <div key={i} style={{ alignSelf: m.from === "user" ? "flex-end" : "flex-start", maxWidth: "78%", padding: "14px 18px", borderRadius: 16, background: m.from === "user" ? "#2563eb" : "rgba(30, 41, 59, 0.9)", border: m.from === "ai" ? "1px solid rgba(148, 163, 184, 0.15)" : "none", color: "#f8fafc", fontSize: 14.5, lineHeight: 1.55, boxShadow: "0 4px 14px rgba(0,0,0,0.2)" }}>
                  {m.text}
                </div>
              ))}
              {loading && <div style={{ color: "#818cf8", fontSize: 13.5 }}>Asistan yanıt hazırlıyor...</div>}
            </div>

            <form onSubmit={send} style={{ display: "flex", gap: 10 }}>
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Mesajınızı yazın..." style={{ flex: 1, background: "rgba(15, 23, 42, 0.95)", border: "1px solid rgba(99, 102, 241, 0.35)", borderRadius: 12, padding: "14px 16px", color: "#fff", fontSize: 14.5, outline: "none" }} />
              <button type="submit" style={{ background: "#4f46e5", color: "#fff", border: "none", borderRadius: 12, padding: "14px 24px", fontSize: 14.5, fontWeight: 700, cursor: "pointer" }}>Gönder</button>
            </form>
          </div>
        ) : !authed ? (
          <form onSubmit={handleLogin} style={{ background: "rgba(15, 23, 42, 0.85)", border: "1px solid rgba(99, 102, 241, 0.25)", borderRadius: 18, padding: 28, maxWidth: 400, margin: "40px auto" }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>🔒 İşletme Girişi</h2>
            <input type="password" value={passInput} onChange={(e) => setPassInput(e.target.value)} placeholder="Şifre (Varsayılan: 1234)" style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 10, padding: "12px", color: "#fff", marginBottom: 14 }} />
            <button type="submit" style={{ width: "100%", background: "#4f46e5", color: "#fff", border: "none", borderRadius: 10, padding: "12px", fontWeight: 700, cursor: "pointer" }}>Giriş Yap</button>
          </form>
        ) : (
          <div style={{ background: "rgba(15, 23, 42, 0.85)", border: "1px solid rgba(99, 102, 241, 0.25)", borderRadius: 18, padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700 }}>📅 Gelen Randevular ({sector})</h2>
              <button onClick={loadAppointments} style={{ background: "#1e293b", color: "#a5b4fc", border: "1px solid #334155", borderRadius: 8, padding: "6px 12px", cursor: "pointer" }}>Yenile</button>
            </div>
            {appointments.length === 0 ? <p style={{ color: "#94a3b8" }}>Henüz kayıtlı randevu yok.</p> : appointments.map((a) => (
              <div key={a.id} style={{ padding: 14, borderRadius: 12, background: "rgba(30, 41, 59, 0.7)", border: "1px solid #334155", marginBottom: 10 }}>
                <div style={{ fontWeight: 700 }}>{a.customer_name || "Müşteri"} — {a.service || "Randevu"}</div>
                <div style={{ fontSize: 13, color: "#94a3b8" }}>{a.appointment_at} • Durum: {a.status}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}