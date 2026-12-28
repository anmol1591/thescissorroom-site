import { salon } from "@/lib/salon";

export const newsletterImageCid = "newsletter-image";
export const maxNewsletterImageBytes = 2 * 1024 * 1024;
export const allowedNewsletterImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

export type NewsletterDraft = {
  subject: string;
  headline: string;
  message: string;
};

export type NewsletterImage = {
  filename: string;
  contentType: string;
  content: Buffer;
};

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function parseNewsletterDraft(input: {
  subject?: unknown;
  headline?: unknown;
  message?: unknown;
}): NewsletterDraft {
  const subject = typeof input.subject === "string" ? input.subject.trim() : "";
  const headline = typeof input.headline === "string" ? input.headline.trim() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";

  if (!subject || subject.length > 180) {
    throw new Error("Write a subject under 180 characters.");
  }
  if (!headline || headline.length > 180) {
    throw new Error("Write a headline under 180 characters.");
  }
  if (!message || message.length > 8000) {
    throw new Error("Write a message under 8000 characters.");
  }

  return { subject, headline, message };
}

export function newsletterImageAllowed(type: string, size: number) {
  return (
    allowedNewsletterImageTypes.includes(type as (typeof allowedNewsletterImageTypes)[number]) &&
    size > 0 &&
    size <= maxNewsletterImageBytes
  );
}

const salonNewsletterImages = [
  { path: "/images/newsletter/reception.jpg", alt: "Reception at The Scissor Room" },
  { path: "/images/newsletter/hair-color.jpg", alt: "Hair colour at The Scissor Room" },
  { path: "/images/newsletter/nails-art.jpg", alt: "Nail art at The Scissor Room" },
  { path: "/images/newsletter/welcome.jpg", alt: "Welcome desk at The Scissor Room" },
] as const;

function messageHtml(message: string) {
  return escapeHtml(message)
    .split(/\n{2,}/)
    .map(
      (paragraph) =>
        `<p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:#f4efe6;text-align:center;">${paragraph.replace(/\n/g, "<br />")}</p>`,
    )
    .join("");
}

function salonImageStrip(origin: string) {
  const cells = salonNewsletterImages
    .slice(1)
    .map((image) => {
      const src = `${origin}${image.path}`;
      return `<td width="33.33%" style="padding:4px;">
                  <img src="${escapeHtml(src)}" alt="${escapeHtml(image.alt)}" width="176" style="display:block;width:100%;height:120px;object-fit:cover;border:0;border-radius:14px;" />
                </td>`;
    })
    .join("");
  const banner = `${origin}${salonNewsletterImages[0].path}`;
  return `<tr>
              <td style="padding:0 20px 12px;">
                <img src="${escapeHtml(banner)}" alt="${escapeHtml(salonNewsletterImages[0].alt)}" width="560" style="display:block;width:100%;max-width:560px;height:220px;object-fit:cover;border:0;border-radius:18px;" />
              </td>
            </tr>
            <tr>
              <td style="padding:0 16px 18px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    ${cells}
                  </tr>
                </table>
              </td>
            </tr>`;
}

export function newsletterHtml(options: {
  origin: string;
  headline: string;
  message: string;
  imageSrc?: string;
  unsubscribeLink: string;
}) {
  const origin = options.origin.replace(/\/$/, "");
  const logo = `${origin}/logo-light.png`;
  const site = origin || "/";
  const image = options.imageSrc
    ? `<tr><td style="padding:0 28px 24px;"><img src="${escapeHtml(options.imageSrc)}" alt="" width="544" style="display:block;width:100%;max-width:544px;height:auto;border:0;border-radius:18px;" /></td></tr>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background:#0b0c0e;color:#f4efe6;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b0c0e;">
      <tr>
        <td align="center" style="padding:28px 12px;">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#14161a;border:1px solid rgba(244,239,230,0.12);border-radius:24px;overflow:hidden;">
            <tr>
              <td style="padding:28px 28px 12px;text-align:center;">
                <img src="${escapeHtml(logo)}" alt="${escapeHtml(salon.name)}" width="120" style="display:inline-block;width:120px;height:auto;border:0;" />
              </td>
            </tr>
            <tr>
              <td style="padding:8px 28px 0;text-align:center;font-family:Georgia,serif;font-size:13px;letter-spacing:0.22em;text-transform:uppercase;color:#d7b277;">
                ${escapeHtml(salon.name)}
              </td>
            </tr>
            <tr>
              <td style="padding:14px 28px 18px;text-align:center;font-family:Georgia,serif;font-size:34px;line-height:1.15;color:#f4efe6;">
                ${escapeHtml(options.headline)}
              </td>
            </tr>
            ${salonImageStrip(origin)}
            ${image}
            <tr>
              <td style="padding:0 28px 8px;font-family:Arial,Helvetica,sans-serif;text-align:center;">
                ${messageHtml(options.message)}
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:12px 28px 28px;">
                <a href="${escapeHtml(site)}" style="display:inline-block;padding:14px 26px;border-radius:999px;background:#3ec6f0;color:#071014;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:700;text-decoration:none;">
                  Visit the salon
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding:0 28px 28px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#b7b1a6;text-align:center;">
                ${escapeHtml(salon.address)}<br />
                ${escapeHtml(salon.phoneDisplay)}<br /><br />
                <a href="${escapeHtml(options.unsubscribeLink)}" style="color:#3ec6f0;text-decoration:underline;">Unsubscribe</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function newsletterText(options: {
  origin: string;
  headline: string;
  message: string;
  unsubscribeLink: string;
}) {
  const origin = options.origin.replace(/\/$/, "");
  return [
    options.headline,
    "",
    options.message,
    "",
    `Visit the salon: ${origin}`,
    "",
    salon.name,
    salon.address,
    salon.phoneDisplay,
    "",
    `To unsubscribe from the ${salon.name} newsletter, open this link:`,
    options.unsubscribeLink,
  ].join("\n");
}
