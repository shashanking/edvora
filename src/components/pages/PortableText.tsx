import React from "react";

type Span = {
  _key?: string;
  _type: string;
  text?: string;
  marks?: string[];
};

type MarkDef = {
  _key: string;
  _type: string;
  href?: string;
};

type Block = {
  _key?: string;
  _type: string;
  style?: string;
  listItem?: "bullet" | "number";
  level?: number;
  children?: Span[];
  markDefs?: MarkDef[];
  // Present when _type === "table".
  hasHeaderRow?: boolean;
  rows?: { _key?: string; cells?: string[] }[];
};

const renderTable = (key: string, block: Block) => {
  const rows = block.rows ?? [];
  if (rows.length === 0) return null;
  const [headerRow, ...bodyRows] = block.hasHeaderRow ? rows : [null, ...rows];

  return (
    <div key={key} className="my-6 overflow-x-auto">
      <table className="w-full border-collapse text-left font-nunito text-[14px] md:text-[15px]">
        {headerRow ? (
          <thead>
            <tr>
              {(headerRow.cells ?? []).map((cell, i) => (
                <th
                  key={i}
                  className="border border-[#0F3CB4]/15 bg-[#F0F4FF] px-3 md:px-4 py-2 md:py-3 font-poppins font-semibold text-[#082A6B]"
                >
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
        ) : null}
        <tbody>
          {bodyRows.map((row, rIdx) => (
            <tr key={row?._key ?? rIdx}>
              {(row?.cells ?? []).map((cell, cIdx) => (
                <td key={cIdx} className="border border-[#0F3CB4]/15 px-3 md:px-4 py-2 md:py-3 text-[#2B2B2B]/90">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const renderSpans = (children: Span[] = [], markDefs: MarkDef[] = []) =>
  children.map((span, i) => {
    let node: React.ReactNode = span.text ?? "";
    const marks = span.marks ?? [];
    if (marks.includes("strong")) node = <strong key={`s-${i}`}>{node}</strong>;
    if (marks.includes("em")) node = <em key={`e-${i}`}>{node}</em>;
    if (marks.includes("underline"))
      node = <span key={`u-${i}`} className="underline">{node}</span>;

    const linkMarkKey = marks.find((markKey) =>
      markDefs.some((def) => def._key === markKey && def._type === "link")
    );
    if (linkMarkKey) {
      const linkDef = markDefs.find((def) => def._key === linkMarkKey);
      if (linkDef?.href) {
        const isExternal = /^https?:\/\//.test(linkDef.href);
        node = (
          <a
            key={`a-${i}`}
            href={linkDef.href}
            className="text-[#082A6B] underline hover:text-[#FFC83D] transition-colors"
            {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {node}
          </a>
        );
      }
    }

    return <React.Fragment key={span._key ?? i}>{node}</React.Fragment>;
  });

/**
 * Minimal Portable Text renderer for Sanity block content.
 * Supports headings, paragraphs, blockquotes, basic marks and lists.
 */
const PortableText: React.FC<{ value?: Block[] }> = ({ value }) => {
  if (!value || !Array.isArray(value) || value.length === 0) return null;

  const out: React.ReactNode[] = [];
  let list: { type: "bullet" | "number"; items: React.ReactNode[] } | null = null;

  const flushList = (key: string) => {
    if (!list) return;
    const ListTag = list.type === "number" ? "ol" : "ul";
    out.push(
      <ListTag
        key={key}
        className={`${
          list.type === "number" ? "list-decimal" : "list-disc"
        } pl-6 space-y-2 text-[#2B2B2B]/90 font-nunito text-[15px] md:text-[17px] leading-relaxed`}
      >
        {list.items}
      </ListTag>
    );
    list = null;
  };

  value.forEach((block, idx) => {
    const key = block._key ?? `b-${idx}`;

    if (block._type === "table") {
      flushList(`list-${idx}`);
      out.push(renderTable(key, block));
      return;
    }

    if (block._type !== "block") return;

    const content = renderSpans(block.children, block.markDefs);

    if (block.listItem) {
      if (!list || list.type !== block.listItem) {
        flushList(`list-${idx}`);
        list = { type: block.listItem, items: [] };
      }
      list.items.push(<li key={key}>{content}</li>);
      return;
    }

    flushList(`list-${idx}`);

    switch (block.style) {
      case "h1":
        out.push(
          <h2 key={key} className="font-poppins font-extrabold text-[26px] md:text-[34px] text-[#082A6B] mt-8 mb-3">
            {content}
          </h2>
        );
        break;
      case "h2":
        out.push(
          <h2 key={key} className="font-poppins font-bold text-[22px] md:text-[28px] text-[#082A6B] mt-8 mb-3">
            {content}
          </h2>
        );
        break;
      case "h3":
        out.push(
          <h3 key={key} className="font-poppins font-bold text-[19px] md:text-[22px] text-[#082A6B] mt-6 mb-2">
            {content}
          </h3>
        );
        break;
      case "h4":
        out.push(
          <h4 key={key} className="font-poppins font-semibold text-[17px] md:text-[19px] text-[#082A6B] mt-6 mb-2">
            {content}
          </h4>
        );
        break;
      case "blockquote":
        out.push(
          <blockquote key={key} className="border-l-4 border-[#FFC83D] pl-4 md:pl-6 my-6 italic text-[#17315F] font-nunito text-[16px] md:text-[19px]">
            {content}
          </blockquote>
        );
        break;
      default:
        out.push(
          <p key={key} className="text-[#2B2B2B]/90 font-nunito text-[15px] md:text-[17px] leading-relaxed my-4">
            {content}
          </p>
        );
    }
  });

  flushList("list-final");

  return <div>{out}</div>;
};

export default PortableText;
