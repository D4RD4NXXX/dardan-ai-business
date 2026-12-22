import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {
  try {
    const { message, sector, history, approvalMode } = await req.json();
    const sys = `Sen ${sector} icin cok kisa (en fazla 2 cumle), net ve nazik Turkce konusan profesyonel bir sekretersin. Bugun 22 Aralik 2026 Sali, yarin 23 Aralik 2026 Carsamba. Musteri mesajinda Ad Soyad, Telefon, Islem ve Gun-Saat bilgilerini zaten verdiyse ASLA tekrar teyit isteme, dogrudan randevuyu onayla. Sadece eksik bilgi varsa eksigi sor.`;
    const msgs = [
      { role: "system", content: sys },
      ...(history || []).map((m: any) => ({ role: m.from === "user" ? "user" : "assistant", content: m.text })),
      { role: "user", content: message }
    ];

    const res = await fetch("https://groq.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: msgs, temperature: 0.3 })
    });
    const data = await res.json();
    let reply = (data?.choices?.[0]?.message?.content || "").trim();

    const allText = [...(history || []).map((m: any) => m.text), message].join(" | ");
    const extRes = await fetch("https://groq.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "Bugun 2026-12-22. Metinden ad_soyad, telefon, islem, tarih_saat (YYYY-MM-DDTHH:mm:ss) bilgilerini JSON olarak cikar. Eksikse bos string ver." },
          { role: "user", content: allText }
        ]
      })
    });
    const extData = await extRes.json();
    let booked = false;

    const parsed = JSON.parse(extData?.choices?.[0]?.message?.content || "{}");
    if (parsed.ad_soyad && parsed.telefon && parsed.tarih_saat) {
      const d = new Date(parsed.tarih_saat);
      if (!isNaN(d.getTime())) {
        const isoDate = d.toISOString();
        const { data: existing } = await supabase
          .from("appointments")
          .select("id")
          .eq("appointment_at", isoDate)
          .neq("status", "Ä°ptal Edildi");

        if (existing && existing.length > 0) {
          reply = "ÃœzgÃ¼nÃ¼m, seÃ§tiÄŸiniz saatte baÅŸka bir randevumuz bulunuyor. FarklÄ± bir saat veya gÃ¼n tercih eder misiniz?";
        } else {
          const st = approvalMode ? "Onay Bekliyor" : "OnaylandÄ±";
          const { error } = await supabase.from("appointments").insert([{
            customer_name: parsed.ad_soyad,
            customer_phone: parsed.telefon,
            service_name: parsed.islem || "Genel Ä°ÅŸlem",
            appointment_at: isoDate,
            status: st
          }]);
          if (!error) booked = true;
        }
      }
    }

    return NextResponse.json({ reply, booked });
  } catch {
    return NextResponse.json({ reply: "BaÄŸlantÄ±da kÄ±sa bir aksaklÄ±k oldu, tekrar dener misiniz?" }, { status: 500 });
  }
}


