import { NextResponse } from "next/server";
import { BNT_EMAIL, InquiryPayload } from "@/lib/contact";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<InquiryPayload>;
    const { formType, subject, name, phone, email, fields } = body;

    if (!name || !email) {
      return NextResponse.json(
        { ok: false, delivered: false, error: "Name and email are required." },
        { status: 400 }
      );
    }

    const recipient = process.env.CONTACT_EMAIL || BNT_EMAIL;
    const emailSubject =
      subject || `New Website Inquiry - ${formType || "BNT Professional Services"}`;

    const allRows: Array<[string, string]> = [
      ["Form Type", formType || "Website Inquiry"],
      ["Full Name", name],
      ["Phone Number", phone || "Not provided"],
      ["Email Address", email],
    ];

    if (fields && typeof fields === "object") {
      for (const [key, value] of Object.entries(fields)) {
        if (typeof value === "string" && value.trim().length > 0) {
          allRows.push([key, value]);
        }
      }
    }

    // Provider 1: Resend API (if RESEND_API_KEY is configured in environment)
    if (process.env.RESEND_API_KEY) {
      const fromAddress =
        process.env.RESEND_FROM_EMAIL ||
        "BNT Professional Services <onboarding@resend.dev>";

      const rowsHtml = allRows
        .map(
          ([label, val]) => `
            <tr>
              <td style="padding:10px 14px;border:1px solid #e2e8f0;font-weight:600;background:#f8fafc;color:#0f172a;width:180px;">${escapeHtml(label)}</td>
              <td style="padding:10px 14px;border:1px solid #e2e8f0;color:#1e293b;">${escapeHtml(val)}</td>
            </tr>`
        )
        .join("");

      const html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#0f172a;">
          <h2 style="margin:0 0 16px 0;color:#0f172a;">${escapeHtml(emailSubject)}</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tbody>${rowsHtml}</tbody>
          </table>
          <p style="margin-top:16px;font-size:12px;color:#64748b;">
            Submitted from BNT Professional Services website. Reply directly to this email to respond to ${escapeHtml(name)} (${escapeHtml(email)}).
          </p>
        </div>
      `;

      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [recipient],
          reply_to: email,
          subject: emailSubject,
          html,
        }),
      });

      if (resendRes.ok) {
        return NextResponse.json({ ok: true, delivered: true, recipient });
      }
    }

    // Provider 2: Web3Forms API (if WEB3FORMS_ACCESS_KEY is configured in environment)
    if (process.env.WEB3FORMS_ACCESS_KEY) {
      const flatPayload: Record<string, string> = {
        access_key: process.env.WEB3FORMS_ACCESS_KEY,
        subject: emailSubject,
        from_name: "BNT Professional Services Website",
        replyto: email,
      };
      for (const [label, val] of allRows) {
        flatPayload[label] = val;
      }

      const w3Res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(flatPayload),
      });

      if (w3Res.ok) {
        return NextResponse.json({ ok: true, delivered: true, recipient });
      }
    }

    // Default: Let client deliver via FormSubmit to info@bntprofessional.com
    return NextResponse.json({
      ok: true,
      delivered: false,
      recipient,
    });
  } catch {
    return NextResponse.json(
      { ok: false, delivered: false, recipient: BNT_EMAIL },
      { status: 500 }
    );
  }
}
