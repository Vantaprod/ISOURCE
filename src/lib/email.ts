import { Resend } from "resend";

if (!process.env.RESEND_API_KEY) {
  console.warn("⚠️ RESEND_API_KEY is not set. Emails will not be sent.");
}

export const resend = new Resend(process.env.RESEND_API_KEY || "re_dummy_key");

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function styleObjToCss(style: Record<string, any>): string {
  return Object.entries(style)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => {
      const prop = k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
      return `${prop}:${v}`;
    })
    .join(";");
}

const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function renderNode(node: any): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") {
    return escapeHtml(String(node));
  }
  if (Array.isArray(node)) {
    return node.map(renderNode).join("");
  }

  if (typeof node === "object" && "type" in node) {
    const { type, props } = node;

    // Functional component
    if (typeof type === "function") {
      try {
        return renderNode(type(props));
      } catch (err) {
        console.error("[EMAIL] Component render failed:", err);
        return "";
      }
    }

    // Fragment or unknown symbol
    if (typeof type === "symbol" || !type) {
      return renderNode(props?.children);
    }

    if (typeof type === "string") {
      const attrs: string[] = [];

      if (props) {
        for (const [k, v] of Object.entries(props)) {
          if (
            k === "children" ||
            k === "dangerouslySetInnerHTML" ||
            k === "key" ||
            k === "ref"
          ) {
            continue;
          }
          if (v === undefined || v === null || v === false) continue;

          const attrName =
            k === "className" ? "class" : k === "htmlFor" ? "for" : k;

          if (k === "style" && typeof v === "object") {
            attrs.push(`style="${escapeHtml(styleObjToCss(v as Record<string, any>))}"`);
          } else if (typeof v === "boolean") {
            if (v) attrs.push(attrName);
          } else {
            attrs.push(`${attrName}="${escapeHtml(String(v))}"`);
          }
        }
      }

      const attrStr = attrs.length ? ` ${attrs.join(" ")}` : "";

      if (VOID_TAGS.has(type)) {
        return `<${type}${attrStr} />`;
      }

      const inner =
        props?.dangerouslySetInnerHTML?.__html ?? renderNode(props?.children);
      return `<${type}${attrStr}>${inner}</${type}>`;
    }
  }

  return "";
}

function renderReactToHtml(react: any): string {
  const rendered = typeof react === "function" ? react({}) : react;
  const body = renderNode(rendered);

  if (
    body.trim().toLowerCase().startsWith("<!doctype") ||
    body.trim().toLowerCase().startsWith("<html")
  ) {
    return body;
  }

  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body style="margin:0;padding:0;background:#ffffff;">
    ${body}
  </body>
</html>`;
}

export async function sendEmail({
  to,
  subject,
  react,
  html,
}: {
  to: string;
  subject: string;
  react?: any;
  html?: string;
}) {
  try {
    const finalHtml = html ?? (react ? renderReactToHtml(react) : "");

    if (!finalHtml) {
      return { success: false, error: new Error("No email content provided") };
    }

    const data = await resend.emails.send({
      from: process.env.EMAIL_FROM || "Isource <onboarding@resend.dev>",
      to,
      subject,
      html: finalHtml,
    });

    console.log(`[Email Sent] ${subject} to ${to}`, data);
    return { success: true, data };
  } catch (error) {
    console.error(`[Email Failed] ${subject} to ${to}`, error);
    return { success: false, error };
  }
}