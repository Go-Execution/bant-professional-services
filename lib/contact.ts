export const BNT_EMAIL = "info@bntprofessional.com";
export const BNT_MAILTO = `mailto:${BNT_EMAIL}`;
export const BNT_PHONE = "(430) 244-1818";
export const BNT_TEL = "tel:4302441818";

export interface InquiryPayload {
  formType: string;
  subject: string;
  name: string;
  phone: string;
  email: string;
  fields?: Record<string, string>;
}

export interface InquiryResult {
  ok: boolean;
  method: "api" | "formsubmit" | "mailto";
  mailtoHref: string;
  message?: string;
}

export function buildMailtoHref(payload: InquiryPayload): string {
  const lines: string[] = [
    `${payload.formType}`,
    "----------------------------------------",
    `Full Name: ${payload.name}`,
    `Phone Number: ${payload.phone}`,
    `Email Address: ${payload.email}`,
  ];

  if (payload.fields) {
    for (const [key, value] of Object.entries(payload.fields)) {
      if (value && value.trim().length > 0) {
        lines.push(`${key}: ${value}`);
      }
    }
  }

  const subject = encodeURIComponent(payload.subject);
  const body = encodeURIComponent(lines.join("\n"));
  return `mailto:${BNT_EMAIL}?subject=${subject}&body=${body}`;
}

export async function submitInquiry(
  payload: InquiryPayload
): Promise<InquiryResult> {
  const mailtoHref = buildMailtoHref(payload);

  // 1. Attempt server-side delivery first if configured (Resend / Web3Forms)
  try {
    const apiRes = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (apiRes.ok) {
      const apiData = await apiRes.json();
      if (apiData?.delivered === true) {
        return {
          ok: true,
          method: "api",
          mailtoHref,
        };
      }
    }
  } catch {
    // Proceed to direct FormSubmit client delivery
  }

  // 2. Deliver directly to info@bntprofessional.com via FormSubmit AJAX
  try {
    const cleanFields: Record<string, string> = {};
    if (payload.fields) {
      for (const [key, value] of Object.entries(payload.fields)) {
        if (value && value.trim().length > 0) {
          cleanFields[key] = value;
        }
      }
    }

    const res = await fetch(`https://formsubmit.co/ajax/${BNT_EMAIL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        "Form Type": payload.formType,
        "Full Name": payload.name,
        "Phone Number": payload.phone,
        "Email Address": payload.email,
        ...cleanFields,
        _subject: payload.subject,
        _template: "table",
        _replyto: payload.email,
        _captcha: "false",
      }),
    });

    const data = await res.json().catch(() => null);

    if (res.ok && (data?.success === true || data?.success === "true")) {
      return {
        ok: true,
        method: "formsubmit",
        mailtoHref,
        message: data?.message,
      };
    }

    return {
      ok: false,
      method: "mailto",
      mailtoHref,
      message:
        data?.message ||
        `Unable to reach the form server directly. You can send your request straight to ${BNT_EMAIL}.`,
    };
  } catch {
    return {
      ok: false,
      method: "mailto",
      mailtoHref,
      message: `Network connection issue. Please click below to email your request directly to ${BNT_EMAIL}.`,
    };
  }
}
