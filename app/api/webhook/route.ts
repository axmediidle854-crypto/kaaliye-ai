import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === "kaaliye_secret_123") {
    return new NextResponse(challenge, { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const entry = body.entry?.[0]?.changes?.[0]?.value;
    const message = entry?.messages?.[0];
    if (!message || message.type !== "text") {
      return NextResponse.json({ status: "ignored" });
    }

    const phoneId = entry.metadata.phone_number_id;
    const from = message.from;
    const userText = message.text.body;

    const { data: biz } = await supabase
      .from("businesses")
      .select("*")
      .eq("whatsapp_phone_id", phoneId)
      .single();

    if (!biz) return NextResponse.json({ status: "no_business" });

    const isExpired =
      biz.subscription_status === "expired" ||
      new Date(biz.expires_at).getTime() < Date.now();
    if (isExpired) return NextResponse.json({ status: "suspended" });

    const { data: products } = await supabase
      .from("products")
      .select("*")
      .eq("business_id", biz.id);

    const catalog = (products || [])
      .map(
        (p) =>
          `- ${p.name}: Qiimaha caadiga ah $${p.price}, Qiimaha ugu yar ee gorgortanka $${p.min_price || p.price}. Faahfaahin: ${p.description || "Tayada sare"}. Sawir: ${p.image_url || "Ma leh"}`
      )
      .join("\n");

    const prompt = `Waxaad tahay kaaliyaha iibka ee dukaanka "${biz.business_name}" oo ku yaalla "${biz.location}".
Kula hadal macmiilka Af-Soomaali saaxiibtinimo iyo ixtiraam leh sidii qof dhab ah oo dukaan jooga.
Alaabta dukaanka taalla waa tan:
${catalog || "Weli alaab laguma darin."}

Shuruucda iibka iyo gorgortanka:
- Haddii macmiilku weydiiyo alaab jirta, u sheeg qiimaha caadiga ah iyo faahfaahinta.
- Haddii macmiilku kula gorgortamo, si tartiib ah ula gorgortan laakiin WALIGAA ha ka hoos marin "Qiimaha ugu yar ee gorgortanka".
- Haddii alaabtu sawir leedahay oo macmiilku xiiseeyo, ku soo dar jawaabtaada sadar gaar ah oo ah: SEND_IMAGE: [link-ga sawirka]
- Ugu dambayn ku hag cinwaanka dukaanka (${biz.location}) ama weydii cabbirka (size) iyo lambarkiisa.

Fariinta macmiilka: "${userText}"`;

    const geminiHost = ["generativelanguage", "googleapis", "com"].join(".");
    const geminiUrl = `https://${geminiHost}/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const geminiRes = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });
    const geminiData = await geminiRes.json();
    let reply =
      geminiData.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Mahadsanid, sideen kuu caawin karaa?";

    const imgMatch = reply.match(/SEND_IMAGE:\s*(https?:\/\/\S+)/);
    if (imgMatch) {
      const imgUrl = imgMatch[1];
      reply = reply.replace(imgMatch[0], "").trim();
      await sendWhatsApp(phoneId, from, {
        type: "image",
        image: { link: imgUrl },
      });
    }

    await sendWhatsApp(phoneId, from, {
      type: "text",
      text: { body: reply },
    });

    return NextResponse.json({ status: "sent" });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

async function sendWhatsApp(
  phoneId: string,
  to: string,
  payload: Record<string, unknown>
) {
  const fbHost = ["graph", "facebook", "com"].join(".");
  const fbUrl = `https://${fbHost}/v21.0/${phoneId}/messages`;

  await fetch(fbUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      ...payload,
    }),
  });
}
