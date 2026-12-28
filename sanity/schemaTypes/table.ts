import { defineField, defineType } from "sanity";

// A simple table block for blog post content (comparisons, pricing grids,
// step-by-step breakdowns, etc). No table-editing plugin is installed —
// the available community one (sanity-plugin-table) targets React 17 and
// an old Sanity UI, incompatible with this project's React 19 / Sanity v4 —
// so this is a plain nested array: rows, each a list of cell strings.
// Rendered in src/components/pages/PortableText.tsx.
export const table = defineType({
    name: "table",
    title: "Table",
    type: "object",
    fields: [
        defineField({
            name: "hasHeaderRow",
            title: "First row is a header",
            type: "boolean",
            initialValue: true,
        }),
        defineField({
            name: "rows",
            title: "Rows",
            type: "array",
            of: [
                {
                    type: "object",
                    name: "tableRow",
                    fields: [
                        defineField({
                            name: "cells",
                            title: "Cells",
                            type: "array",
                            of: [{ type: "string" }],
                        }),
                    ],
                    preview: {
                        select: { cells: "cells" },
                        prepare({ cells }: { cells?: string[] }) {
                            return { title: (cells ?? []).join(" | ") || "Empty row" };
                        },
                    },
                },
            ],
        }),
    ],
    preview: {
        select: { rows: "rows" },
        prepare({ rows }: { rows?: unknown[] }) {
            return { title: `Table (${rows?.length ?? 0} rows)` };
        },
    },
});
