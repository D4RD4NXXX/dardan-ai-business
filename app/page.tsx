"use client";
import React, { useState, useEffect } from "react";

export default function Home() {
  const [tab, setTab] = useState<"chat" | "panel" | "settings">("chat");
  const [isAuth, setIsAuth] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [adminPin, setAdminPin] = useState("1234");
  const [pinErr, setPinErr] = useState(false);
  const [sector, setSector] = useState("Diş Kliniği");
  const [bizName, setBizName] = useState("Adana Özel Diş Polikliniği");
  const [workHours, setWorkHours] = useState("09:00 - 19:00 (30 dk)");
  const [approvalMode, setApprovalMode] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [msgs, setMsgs] = useState([{ from: "ai", text: "Merhaba, hoş geldiniz! Ben Dardan AI asistanınız. Randevu almak veya bilgi edinmek için nasıl yardımcı olabilirim?" }]);
  const [apts, setApts] = useState<any[]>([]);

  const loadApts = async () => {
    const r = await fetch("/api/appointments");
    const d = await r.json();
    setApts(d.appointments || []);
  };

  useEffect(() => {
    loadApts();
    const savedPin = localStorage.getItem("dardan_pin");
    if (savedPin) setAdminPin(savedPin);
  }, []);

  const handlePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === adminPin) {
      setIsAuth(true);
      setPinErr(false);
      setPinInput("");
      setTab("panel");
    } else {
      setPinErr(true);
    }
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input;
    const nextMsgs = [...msgs, { from: "user", text }];
    setMsgs(nextMsgs);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, sector: `${bizName} (${sector})`, history: msgs, approvalMode })
      });
      const data = await res.json();
      setMsgs([...nextMsgs, { from: "ai", text: data.reply }]);
      if (data.booked) await loadApts();
    } catch {
      setMsgs([...nextMsgs, { from: "ai", text: "Bağlantı hatası." }]);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status })
    });
    loadApts();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 flex flex-col justify-between">
      <div className="max-w-5xl w-full mx-auto space-y-6">
        <header className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-xl font-bold">{bizName}</h1>
            <p className="text-xs text-slate-400">Dardan AI Asistan • 7/24 Akıllı Randevu Sistemi</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setTab("chat")} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${tab==="chat"?"bg-indigo-600":"bg-slate-800"}`}>Müşteri Asistanı</button>
            <button onClick={() => setTab("panel")} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${tab==="panel"?"bg-indigo-600":"bg-slate-800"}`}>
              {isAuth ? `İşletme Paneli (${apts.length})` : "🔒 İşletme Girişi"}
            </button>
            {isAuth && (
              <>
                <button onClick={() => setTab("settings")} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${tab==="settings"?"bg-indigo-600":"bg-slate-800"}`}>Ayarlar</button>
                <button onClick={() => { setIsAuth(false); setTab("chat"); }} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-950 text-rose-300">Çıkış</button>
              </>
            )}
          </div>
        </header>

        {tab === "chat" && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col h-[500px]">
            <div className="text-xs text-emerald-400 pb-2 mb-3 border-b border-slate-800 flex justify-between">
              <span>● Canlı Dardan AI Asistan ({bizName})</span>
              <span>7/24 Aktif</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3">
              {msgs.map((m, i) => (
                <div key={i} className={`p-3 rounded-xl text-sm max-w-[80%] ${m.from==="user"?"bg-indigo-600 ml-auto":"bg-slate-800"}`}>{m.text}</div>
              ))}
              {loading && <div className="text-xs text-slate-400">Asistan yazıyor...</div>}
            </div>
            <form onSubmit={send} className="mt-3 flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Merhaba, randevu almak istiyorum..." className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm" />
              <button type="submit" className="bg-indigo-600 px-4 py-2 rounded-xl text-sm font-medium">Gönder</button>
            </form>
          </div>
        )}

        {tab !== "chat" && !isAuth && (
          <form onSubmit={handlePin} className="max-w-sm mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-center">
            <h2 className="text-base font-semibold">🔒 İşletme Sahibi Girişi</h2>
            <p className="text-xs text-slate-400">Randevuları ve ayarları görmek için şifrenizi girin. (Varsayılan: 1234)</p>
            <input type="password" value={pinInput} onChange={(e) => setPinInput(e.target.value)} placeholder="Şifre..." className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-center text-sm" />
            {pinErr && <p className="text-xs text-rose-400">Hatalı şifre, tekrar deneyin.</p>}
            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 py-2.5 rounded-xl text-sm font-medium">Giriş Yap</button>
          </form>
        )}

        {tab === "panel" && isAuth && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 min-h-[420px]">
              <div className="flex justify-between items-center">
                <h2 className="text-sm font-semibold">Canlı Randevu & Onay Kuyruğu</h2>
                <button onClick={loadApts} className="text-xs text-indigo-400">Yenile</button>
              </div>
              {apts.length === 0 ? (
                <p className="text-xs text-slate-400">Henüz aktif randevu yok.</p>
              ) : (
                apts.map((a) => (
                  <div key={a.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap justify-between items-center gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-white">{a.customer_name} • <span className="text-slate-400">{a.customer_phone}</span></p>
                      <p className="text-slate-400 mt-0.5">{a.service_name} • {new Date(a.appointment_at).toLocaleString("tr-TR")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-full ${a.status==="Onaylandı"?"bg-emerald-500/10 text-emerald-400":a.status==="İptal Edildi"?"bg-rose-500/10 text-rose-400":"bg-amber-500/10 text-amber-400"}`}>{a.status}</span>
                      {a.status === "Onay Bekliyor" && <button onClick={() => updateStatus(a.id, "Onaylandı")} className="bg-emerald-600 px-2.5 py-1 rounded">Onayla</button>}
                      <button onClick={() => updateStatus(a.id, "Hatırlatma Gönderildi")} className="bg-slate-800 px-2.5 py-1 rounded">Hatırlat</button>
                      <button onClick={() => updateStatus(a.id, "İptal Edildi")} className="bg-rose-950/60 text-rose-300 px-2.5 py-1 rounded">İptal</button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs h-fit">
              <h3 className="font-semibold text-sm">Kanal & Entegrasyon Durumu</h3>
              <div className="p-2.5 rounded bg-slate-950 flex justify-between"><span>Web Müşteri Asistanı</span><span className="text-emerald-400">Aktif</span></div>
              <div className="p-2.5 rounded bg-slate-950 flex justify-between"><span>Supabase Veritabanı</span><span className="text-emerald-400">Bağlı</span></div>
              <div className="p-2.5 rounded bg-slate-950 flex justify-between"><span>Bulut AI Motoru</span><span className="text-emerald-400">7/24 Aktif</span></div>
              <div className="p-2.5 rounded bg-amber-950/30 border border-amber-500/30 space-y-1">
                <div className="flex justify-between text-amber-200"><span>WhatsApp Business API</span><span>Hazır</span></div>
              </div>
            </div>
          </div>
        )}

        {tab === "settings" && isAuth && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs max-w-2xl">
            <h2 className="text-sm font-semibold">İşletme & Güvenlik Ayarları</h2>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-semibold text-white text-sm">Yoğunluk Modu (Önce Bana Sor)</p>
                <p className="text-slate-400 mt-1">Açıkken randevular otomatik onaylanmaz, onayınıza düşer.</p>
              </div>
              <button onClick={() => setApprovalMode(!approvalMode)} className={`px-4 py-2 rounded-lg font-medium ${approvalMode?"bg-amber-500 text-slate-950":"bg-slate-800 text-slate-300"}`}>
                {approvalMode ? "Açık (Onaya Düşer)" : "Kapalı (Otomatik Onay)"}</button>
            </div>
            <div className="space-y-2">
              <label className="block text-slate-400">Sektör</label>
              <select value={sector} onChange={(e) => setSector(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm">
                <option>Diş Kliniği</option>
                <option>Berber ve Kuaför</option>
                <option>Güzellik Salonu</option>
                <option>Oto Yıkama & Detay</option>
                <option>Restoran & Kebapçı</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-slate-400">İşletme Giriş Şifresi (PIN)</label>
              <input value={adminPin} onChange={(e) => { setAdminPin(e.target.value); localStorage.setItem("dardan_pin", e.target.value); }} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="space-y-2">
              <label className="block text-slate-400">İşletme Adı</label>
              <input value={bizName} onChange={(e) => setBizName(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="space-y-2">
              <label className="block text-slate-400">Çalışma Saatleri</label>
              <input value={workHours} onChange={(e) => setWorkHours(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
        )}
      </div>
      <footer className="max-w-5xl w-full mx-auto pt-6 border-t border-slate-900 text-center text-xs text-slate-500">
        Altyapı &amp; Yapay Zekâ: Dardan AI Business
      </footer>
    </div>
  );
}