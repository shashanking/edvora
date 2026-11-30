import { defineType, defineField } from "sanity";

// Marketing/detail page for a single subject (Phonics, Math Fundamentals,
// etc). Linked to a course shown on the homepage/young-learners/adult-
// learners cards by matching this doc's slug against the card's title,
// slugified the same way — see src/lib/course-catalog.ts's slugify().
// If no coursePage matches a course's slug, /courses/[slug] falls back to
// that course's own Supabase title/description/duration/rating.
export const coursePage = defineType({
    name: "coursePage",
    title: "Course Page",
    type: "document",
    groups: [
        { name: "content", title: "Content", default: true },
        { name: "seo", title: "SEO" },
    ],
    fields: [
        defineField({
            name: "title",
            title: "Title",
            type: "string",
            group: "content",
            description: "Must match the course's name shown on its card, e.g. \"Math Fundamentals for Kids\".",
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: "slug",
            title: "Slug",
            type: "slug",
            group: "content",
            description: "URL path under /courses/. Use \"Generate\" from the title.",
            options: { source: "title", maxLength: 96 },
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: "ageRange",
            title: "Age range",
            type: "string",
            group: "content",
            description: "Shown as the eyebrow above the heading, e.g. \"Ages 4-6\".",
        }),
        defineField({
            name: "image",
            title: "Image",
            type: "image",
            group: "content",
            options: { hotspot: true },
        }),
        defineField({
            name: "description",
            title: "Description",
            type: "text",
            rows: 6,
            group: "content",
            description: "Longer intro paragraph(s) for the page, separate from the short card blurb.",
        }),
        defineField({
            name: "highlights",
            title: "Highlights",
            type: "array",
            group: "content",
            description: "Curriculum points or key features, shown as a grid of cards.",
            of: [
                {
                    type: "object",
                    fields: [
                        defineField({ name: "title", title: "Title", type: "string" }),
                        defineField({ name: "description", title: "Description", type: "text", rows: 3 }),
                    ],
                },
            ],
        }),
        defineField({
            name: "faqs",
            title: "FAQs",
            type: "array",
            group: "content",
            of: [{ type: "blogFaqItem" }],
        }),

        // ---- SEO group ----
        defineField({
            name: "metaTitle",
            title: "Meta Title",
            type: "string",
            group: "seo",
            description: "Overrides <title> and og:title. Falls back to Title.",
            validation: (rule) => rule.max(70),
        }),
        defineField({
            name: "metaDescription",
            title: "Meta Description",
            type: "text",
            rows: 3,
            group: "seo",
            description: "Shown in search results. Falls back to Description.",
            validation: (rule) => rule.max(170),
        }),
        defineField({
            name: "ogImage",
            title: "Social Share Image",
            type: "image",
            group: "seo",
            description: "Falls back to Image.",
        }),
    ],
    preview: {
        select: { title: "title", subtitle: "ageRange", media: "image" },
    },
});
