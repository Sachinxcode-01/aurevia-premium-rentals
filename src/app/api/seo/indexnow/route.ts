import { NextRequest, NextResponse } from "next/server";
import { verifyApiAuth } from "@/lib/auth/rbac";
import { SEO_CONFIG } from "@/lib/seo/config";
import { buildCanonicalUrl } from "@/lib/seo/canonical";

/**
 * Protected IndexNow submission endpoint for notifying Bing/Yandex/search partners
 * when public catalog, category, guide, or location URLs change.
 */
export async function POST(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  const hasCronSecret =
    Boolean(cronSecret) && authHeader === `Bearer ${cronSecret}`;

  if (!hasCronSecret) {
    const authRes = await verifyApiAuth(req, ["admin", "super_admin"]).catch(() => null);
    if (!authRes?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized IndexNow trigger." },
        { status: 401 }
      );
    }
  }

  const indexNowKey = process.env.INDEXNOW_KEY;
  if (!indexNowKey) {
    return NextResponse.json(
      {
        success: false,
        error: "INDEXNOW_KEY is not configured in environment variables.",
      },
      { status: 400 }
    );
  }

  let paths: string[] = ["/", "/explore"];
  try {
    const body = (await req.json()) as { paths?: string[] };
    if (Array.isArray(body?.paths) && body.paths.length > 0) {
      paths = body.paths.slice(0, 100);
    }
  } catch {
    // Use default core paths when no JSON body is provided
  }

  const host = new URL(SEO_CONFIG.siteUrl).hostname;
  const urlList = paths.map((p) => buildCanonicalUrl(p));

  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key: indexNowKey,
        keyLocation: `${SEO_CONFIG.siteUrl}/${indexNowKey}.txt`,
        urlList,
      }),
    });

    return NextResponse.json({
      success: response.ok,
      status: response.status,
      submittedCount: urlList.length,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "IndexNow request failed";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
