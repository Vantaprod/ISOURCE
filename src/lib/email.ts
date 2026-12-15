import * as React from "react";
import { Resend } from "resend";

const cleanResendKey = (process.env.RESEND_API_KEY || "")
  .replace(/[\r\n\s]+/g, "")
  .trim();

if (!cleanResendKey) {
  console.warn("⚠️ RESEND_API_KEY is not set. Emails will not be sent.");
}

export const resend = new Resend(cleanResendKey || "re_dummy_key");

const cleanFrom = (
  process.env.EMAIL_FROM ||
  "Isource <notifications@notifications.isourcemarket.com>"
)
  .replace(/[\r\n]+/g, " ")
  .trim();

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const UNITLESS_CSS_PROPS = new Set([
  "animationIterationCount",
  "aspectRatio",
  "borderImageOutset",
  "borderImageSlice",
  "borderImageWidth",
  "boxFlex",
  "boxFlexGroup",
  "boxOrdinalGroup",
  "columnCount",
  "columns",
  "flex",
  "flexGrow",
  "flexPositive",
  "flexShrink",
  "flexNegative",
  "flexOrder",
  "gridArea",
  "gridRow",
  "gridRowEnd",
  "gridRowSpan",
  "gridRowStart",
  "gridColumn",
  "gridColumnEnd",
  "gridColumnSpan",
  "gridColumnStart",
  "fontWeight",
  "lineClamp",
  "lineHeight",
  "opacity",
  "order",
  "orphans",
  "tabSize",
  "widows",
  "zIndex",
  "zoom",
  "fillOpacity",
  "floodOpacity",
  "stopOpacity",
  "strokeDasharray",
  "strokeDashoffset",
  "strokeMiterlimit",
  "strokeOpacity",
  "strokeWidth",
]);

function styleObjToCss(style: Record<string, any>): string {
  return Object.entries(style)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => {
      const prop = k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
      let val = v;
      if (typeof v === "number" && v !== 0 && !UNITLESS_CSS_PROPS.has(k)) {
        val = `${v}px`;
      }
      return `${prop}:${val}`;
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

    if (typeof type === "function") {
      try {
        return renderNode(type(props));
      } catch (err) {
        console.error("[EMAIL] Component render failed:", err);
        return "";
      }
    }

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
            attrs.push(
              `style="${escapeHtml(styleObjToCss(v as Record<string, any>))}"`
            );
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

function wrapHtml(body: string): string {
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

async function renderReactToHtml(react: any): Promise<string> {
  const element =
    typeof react === "function" ? React.createElement(react) : react;

  try {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const body = renderToStaticMarkup(element as React.ReactElement);
    return wrapHtml(body);
  } catch (err) {
    console.error(
      "[EMAIL] react-dom/server failed, falling back to custom serializer:",
      err
    );
    const body = renderNode(element);
    return wrapHtml(body);
  }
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
    const finalHtml = html ?? (react ? await renderReactToHtml(react) : "");

    if (!finalHtml) {
      return { success: false, error: new Error("No email content provided") };
    }

    const cleanTo = to.replace(/[\r\n\s]+/g, "");
    const cleanSubject = subject.replace(/[\r\n]+/g, " ").trim();

    const data = await resend.emails.send({
      from: cleanFrom,
      to: cleanTo,
      subject: cleanSubject,
      html: finalHtml,
    });

    console.log(`[Email Sent] ${cleanSubject} to ${cleanTo}`, data);
    return { success: true, data };
  } catch (error) {
    console.error(`[Email Failed] ${subject} to ${to}`, error);
    return { success: false, error };
  }
}