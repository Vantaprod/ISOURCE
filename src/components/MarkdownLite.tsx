import * as React from "react";

export function MarkdownLite({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length > 0) {
      elements.push(
        <p key={`p-${elements.length}`} className="mb-4 leading-relaxed">
          {paragraph.join(" ")}
        </p>
      );
      paragraph = [];
    }
  };

  lines.forEach((raw, i) => {
    const line = raw.trim();

    if (line.startsWith("## ")) {
      flush();
      elements.push(
        <h2 key={`h2-${i}`} className="text-lg font-bold text-charcoal mt-6 mb-2">
          {line.slice(3)}
        </h2>
      );
      return;
    }

    if (line.startsWith("### ")) {
      flush();
      elements.push(
        <h3 key={`h3-${i}`} className="text-base font-bold text-charcoal mt-4 mb-2">
          {line.slice(4)}
        </h3>
      );
      return;
    }

    if (line.startsWith("- ")) {
      flush();
      elements.push(
        <li key={`li-${i}`} className="ml-5 list-disc mb-1 leading-relaxed">
          {line.slice(2)}
        </li>
      );
      return;
    }

    if (line === "") {
      flush();
      return;
    }

    paragraph.push(line);
  });

  flush();

  return (
    <div className={className || "text-sm md:text-base text-charcoal/90"}>
      {elements}
    </div>
  );
}