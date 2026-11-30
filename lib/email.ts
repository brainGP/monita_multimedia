import { DRESS_PARTNER_MESSAGE } from "../config/dress-partners";
import nodemailer from "nodemailer";

const getGmailCredentials = () => {
  const user = process.env.GMAIL_USER?.trim();
  const password = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  return user && password ? { user, pass: password } : null;
};

const resendConfigured = () => !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export const emailConfigured = () => !!getGmailCredentials() || resendConfigured();
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]!));

async function sendEmail(to: string, subject: string, html: string) {
  const gmail = getGmailCredentials();
  if (gmail) {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: gmail,
    });
    const result = await transporter.sendMail({
      from: process.env.EMAIL_FROM || gmail.user,
      to,
      subject,
      html,
    });
    return result.accepted.length > 0 && result.rejected.length === 0;
  }

  if (!resendConfigured()) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, html }),
  });
  return response.ok;
}

export async function sendInvitation(to: string, name: string, link: string) {
  const html = `<div style="margin:0;padding:32px 16px;background:#080f20;color:#fff8e7;font-family:Arial,sans-serif;text-align:center">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;border:1px solid #6f5b32;border-radius:20px;background:#101b31">
  <p style="color:#e8c477;letter-spacing:.2em;font-size:12px">MONITA 2027</p><h1 style="color:#e8c477;font-family:Georgia,serif">Таны хувийн урилга</h1>
  <p>Сайн уу, ${escapeHtml(name)}!</p><p style="line-height:1.7">Таны урилга бэлэн боллоо. Доорх товчоор хувийн мэдээллээ нээнэ үү.</p>
  <p style="margin:28px 0"><a href="${escapeHtml(link)}" style="display:inline-block;background:#e8c477;color:#2a1d05;padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:bold">Урилгаа нээх</a></p>
  <p style="font-size:12px;color:#c5c0b3;line-height:1.6">Энэ холбоос зөвхөн танд зориулагдсан. Монитагаа нууцалж, холбоосоо бусдад бүү дамжуулаарай.</p></div></div>`;
  return sendEmail(to, "Шинэ жил 2027 — Таны хувийн урилга", html);
}

export async function sendEventDetails(to: string, details: {
  name: string;
  date: string;
  location: string;
  mapUrl: string;
  monita: string;
  dressPartner: string | null;
  dressTheme: string;
  dressDescription: string;
  colors: string[];
  clothing: string;
  accessories: string;
  personalDressCode: string;
}) {
  const colors = details.colors.map((color) => `<span style="display:inline-block;margin:4px 4px 0 0;padding:7px 12px;border:1px solid #76623a;border-radius:999px;color:#f5dc9a;font-size:13px">${escapeHtml(color)}</span>`).join("");
  const rows = [
    ["Хэзээ", details.date],
    ["Хаана", details.location],
  ].map(([label, value]) => `<tr><td style="padding:10px 0;color:#d4bd84;font-size:13px;vertical-align:top">${label}</td><td style="padding:10px 0 10px 14px;color:#fff8e7;font-size:14px;line-height:1.6">${escapeHtml(value)}</td></tr>`).join("");
  const html = `<!doctype html><html lang="mn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
  @keyframes twinkle{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.12)}}
  .twinkle{display:inline-block;animation:twinkle 2s ease-in-out infinite}
  @media(max-width:600px){.mail-card{padding:24px 18px!important}.mail-title{font-size:28px!important}}
  </style></head><body style="margin:0;padding:24px 12px;background:#080f20;color:#fff8e7;font-family:Arial,sans-serif">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
  <table class="mail-card" role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;padding:36px 34px;border:1px solid #655630;border-radius:22px;background:#101b31">
  <tr><td align="center" style="padding-bottom:22px"><div style="color:#e8c477;font-size:12px;letter-spacing:.25em">ШИНЭ ЖИЛ · 2027</div>
  <h1 class="mail-title" style="margin:14px 0 8px;color:#f3d58f;font-family:Georgia,serif;font-size:34px">Сайн уу, ${escapeHtml(details.name)}!</h1>
  <p style="margin:0;color:#d5d0c4;font-size:15px;line-height:1.7">Шинэ жилийн үдэшлэгийн таны хувийн мэдээлэл бэлэн боллоо <span class="twinkle" style="color:#e8c477">✦</span></p></td></tr>
  <tr><td style="padding:20px 22px;border:1px solid #3c382e;border-radius:16px;background:#0b1427">
  <h2 style="margin:0 0 10px;color:#e8c477;font-family:Georgia,serif;font-size:21px">Арга хэмжээний мэдээлэл</h2>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">${rows}</table>
  <p style="margin:16px 0 0"><a href="${escapeHtml(details.mapUrl)}" style="color:#f3d58f;font-size:14px;text-decoration:underline">Газрын зураг харах</a></p></td></tr>
  <tr><td align="center" style="padding:22px 18px;border:1px solid #76623a;border-radius:16px;background:#211e18">
  <div style="color:#d9c99e;font-size:12px;letter-spacing:.16em">ТАНЫ МОНИТА</div>
  <div style="margin-top:8px;color:#f3d58f;font-family:Georgia,serif;font-size:27px">${escapeHtml(details.monita)}</div>
  <p style="margin:9px 0 0;color:#d5d0c4;font-size:13px">Монитагаа нууцалж, бэлгээ бэлдээрэй.</p></td></tr>
  ${details.dressPartner ? `<tr><td style="padding:22px 18px;border:1px solid #76623a;border-radius:16px;background:#172231;text-align:center"><div style="color:#d9c99e;font-size:13px">ХАМТ ХУВЦАСЛАХ ХОС</div><div style="margin-top:8px;color:#f3d58f;font-family:Georgia,serif;font-size:27px">${escapeHtml(details.dressPartner)}</div><p style="color:#d5d0c4;font-size:14px;line-height:1.7">${DRESS_PARTNER_MESSAGE}</p></td></tr>` : ""}
  <tr><td style="padding:22px 2px 6px"><h2 style="margin:0 0 12px;color:#e8c477;font-family:Georgia,serif;font-size:21px">Таны хувцаслалт</h2>
  ${details.personalDressCode ? `<p style="margin:0 0 8px;color:#fff8e7;font-size:14px;line-height:1.7"><b>Хувийн код:</b> ${escapeHtml(details.personalDressCode)}</p>` : ""}
  ${details.dressTheme ? `<p style="margin:0 0 8px;color:#fff8e7;font-size:14px;line-height:1.7"><b>Сэдэв:</b> ${escapeHtml(details.dressTheme)}</p>` : ""}
  ${details.dressDescription ? `<p style="margin:0 0 8px;color:#d5d0c4;font-size:13px;line-height:1.7">${escapeHtml(details.dressDescription)}</p>` : ""}
  <p style="margin:0 0 5px;color:#d5d0c4;font-size:13px">Өнгөний сонголт</p><div>${colors}</div>
  ${details.clothing ? `<p style="margin:12px 0 0;color:#d5d0c4;font-size:13px;line-height:1.7"><b>Хувцас:</b> ${escapeHtml(details.clothing)}</p>` : ""}
  ${details.accessories ? `<p style="margin:6px 0 0;color:#d5d0c4;font-size:13px;line-height:1.7"><b>Дагалдах зүйл:</b> ${escapeHtml(details.accessories)}</p>` : ""}
  </td></tr>
  <tr><td align="center" style="padding-top:24px;color:#aaa596;font-size:12px;line-height:1.7">Энэ мэдээлэл зөвхөн танд зориулагдсан. Монитагаа найзууддаа бүү хэлээрэй.<br>Дурсамж дүүрэн үдэшлэг дээр уулзацгаая!</td></tr>
  </table></td></tr></table></body></html>`;
  return sendEmail(to, "Шинэ жил 2027 — Таны хувийн мэдээлэл", html);
}
