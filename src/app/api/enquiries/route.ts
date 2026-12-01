import { NextRequest, NextResponse } from "next/server";
import { createServiceSupabaseClient } from "@/lib/supabase/server";
import { realtimeHub } from "@/lib/realtime/realtimeHub";
import { sendEmail } from "@/lib/email/mailer";
import { checkRateLimit } from "@/lib/security/rateLimit";
import { escapeHtml } from "@/lib/security/sanitize";
import { BUSINESS_CONFIG } from "@/config/business";

export async function POST(req: NextRequest) {
  try {
    const rateCheck = checkRateLimit(req, "enquiries-post", { windowMs: 5 * 60 * 1000, maxRequests: 10 });
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many inquiry submissions. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { customerName, customerEmail, customerPhone, subject, equipmentInterest, rentalDates, message } = body;

    if (!customerName || !customerEmail || !message) {
      return NextResponse.json({ success: false, error: "Name, email, and message are required" }, { status: 400 });
    }

    const cleanEmail = String(customerEmail).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 254) {
      return NextResponse.json({ success: false, error: "Please provide a valid email address." }, { status: 400 });
    }

    const cleanName = String(customerName).trim().slice(0, 120);
    const cleanPhone = customerPhone ? String(customerPhone).trim().slice(0, 30) : "Not provided";
    const cleanSubject = subject ? String(subject).trim().slice(0, 150) : "Rental Inquiry";
    const cleanGear = equipmentInterest ? String(equipmentInterest).trim().slice(0, 200) : "General Cinema Gear";
    const cleanDates = rentalDates ? String(rentalDates).trim().slice(0, 100) : undefined;
    const cleanMessage = String(message).trim().slice(0, 4000);

    const refNo = `ENQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const newEnquiry = {
      id: `enq-${Date.now()}`,
      referenceNo: refNo,
      customerName: cleanName,
      customerEmail: cleanEmail,
      customerPhone: cleanPhone,
      subject: cleanSubject,
      equipmentInterest: cleanGear,
      rentalDates: cleanDates,
      message: cleanMessage,
      status: "new",
      priority: cleanSubject === "rental" || cleanSubject === "urgent" ? "high" : "medium",
      createdAt: new Date().toISOString(),
      responses: [],
    };

    const supabase = await createServiceSupabaseClient();

    // 1. Fetch existing enquiries from Supabase website_settings
    const { data: existingSetting } = await supabase
      .from("website_settings")
      .select("value")
      .eq("key", "aurevia_online_enquiries")
      .maybeSingle();

    let enquiries: any[] = [];
    if (existingSetting?.value) {
      try {
        enquiries = JSON.parse(existingSetting.value);
        if (!Array.isArray(enquiries)) enquiries = [];
      } catch { }
    }

    // Prepend new enquiry
    enquiries.unshift(newEnquiry);

    // Persist back to Supabase
    await supabase.from("website_settings").upsert({
      key: "aurevia_online_enquiries",
      value: JSON.stringify(enquiries),
    });

    // 2. Insert notification into Supabase notifications table
    await supabase.from("notifications").insert({
      title: "New Online Enquiry",
      message: `Enquiry #${refNo} received from ${customerName} (${customerEmail}): "${subject || "Rental inquiry"}"`,
    }).catch(() => { });

    // 3. Broadcast Realtime Event to Admin Panel
    realtimeHub.broadcast("ENQUIRY_UPDATED", { enquiryId: newEnquiry.id, status: "new" }, "public_website");

    // 4. Send Confirmation Email to Customer & Alert to Owner (with HTML escaping)
    const ownerEmail = BUSINESS_CONFIG.contact.founderEmail;
    const safeName = escapeHtml(cleanName);
    const safeSubject = escapeHtml(cleanSubject);
    const safeMessage = escapeHtml(cleanMessage).replace(/\n/g, "<br>");
    const safeEmail = escapeHtml(cleanEmail);
    const safePhone = escapeHtml(cleanPhone);
    const safeGear = escapeHtml(cleanGear);
    const safeDates = escapeHtml(cleanDates || "N/A");

    sendEmail({
      to: cleanEmail,
      subject: `[${refNo}] We received your inquiry - AUREVIA Concierge`,
      text: `Hello ${cleanName},\n\nThank you for reaching out to AUREVIA. We have received your inquiry #${refNo} regarding "${cleanSubject}". Our concierge team will review your request and reply shortly.\n\nBest regards,\nAUREVIA Concierge Team`,
      html: `
        <div style="font-family: -apple-system, sans-serif; padding: 24px; color: #18181b;">
          <h2 style="color: #0a0a0a;">Inquiry Received [${refNo}]</h2>
          <p>Hello <strong>${safeName}</strong>,</p>
          <p>Thank you for contacting AUREVIA. Our concierge team has received your message regarding <strong>${safeSubject}</strong> and will get back to you promptly.</p>
          <blockquote style="background: #f4f4f5; padding: 12px; border-left: 3px solid #d8b36a; margin: 16px 0;">
            ${safeMessage}
          </blockquote>
          <p style="font-size: 12px; color: #71717a;">AUREVIA Luxury Camera Rentals · Customer Care</p>
        </div>
      `,
      notificationType: "general",
    }).catch(() => { });

    sendEmail({
      to: ownerEmail,
      subject: `[AUREVIA Enquiry #${refNo}] ${cleanName} - ${cleanSubject}`,
      text: `New online inquiry #${refNo} from ${cleanName} (${cleanEmail}, ${cleanPhone}):\n\nGear: ${cleanGear}\nDates: ${cleanDates || "N/A"}\n\nMessage:\n${cleanMessage}`,
      html: `
        <div style="font-family: -apple-system, sans-serif; padding: 24px; color: #18181b;">
          <h2 style="color: #0a0a0a;">New Online Inquiry #${refNo}</h2>
          <p><strong>Customer:</strong> ${safeName} (${safeEmail}, ${safePhone})</p>
          <p><strong>Gear Interest:</strong> ${safeGear}</p>
          <p><strong>Dates:</strong> ${safeDates}</p>
          <p><strong>Subject:</strong> ${safeSubject}</p>
          <blockquote style="background: #f4f4f5; padding: 12px; border-left: 3px solid #d8b36a; margin: 16px 0;">
            ${safeMessage}
          </blockquote>
        </div>
      `,
      notificationType: "general",
    }).catch(() => { });

    return NextResponse.json({
      success: true,
      referenceNo: refNo,
      data: newEnquiry,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to submit enquiry";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
