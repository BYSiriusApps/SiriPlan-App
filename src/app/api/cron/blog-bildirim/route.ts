import { NextRequest, NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/webhook-signature";
import { blogPosts } from "@/lib/blog-posts";
import { sendAdminTelegramMessage } from "@/lib/telegram";

export const runtime = "nodejs";

// Otomatik blog yayınları için kontrol bildirimi: bugün (İstanbul) tarihli bir yazı varsa
// platform admine Telegram ile başlık + link gönderir. Yalnızca statik blog verisini okur;
// veritabanına dokunmaz. Günde bir kez çalışır (vercel.json) → aynı yazı için tek bildirim.
export async function GET(req: NextRequest) {
  if (!isCronAuthorized(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
  const fresh = blogPosts.filter((p) => p.isoDate === today);
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://siriplan.com";
  for (const p of fresh) {
    await sendAdminTelegramMessage(
      `📝 <b>Yeni blog yazısı yayınlandı</b>\n\n${p.title.replace(/[<>&]/g, "")}\n${base}/blog/${p.slug}\n\nLütfen kontrol edin (hata varsa söyleyin, düzeltip yeniden yayınlarım).`
    ).catch(() => {});
  }
  return NextResponse.json({ date: today, notified: fresh.map((p) => p.slug) });
}
