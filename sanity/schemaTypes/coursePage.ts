import { defineType, defineField } from "sanity";

// Marketing/detail page for a single subject (Phonics, Math Fundamentals,
// etc). Attached to a course card on the homepage/young-learners/adult-
// learners pages via `linkedCourseTitle` — NOT via slug or this doc's own
// Title, since those are free to be a nicer display name ("Phonics
// Programme") while the LMS course it's attached to is literally named
// "PHONICS". The card's link is resolved server-side in page.tsx by
// matching linkedCourseTitle against the course's title (case/whitespace
// insensitive), so the actual slug can be anything readable.
// If no coursePage is linked to a course, /courses/[slug] falls back to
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
            name: "linkedCourseTitle",
            title: "Linked LMS course",
            type: "string",
            group: "content",
            description:
                "Must exactly match the course's name as entered in the LMS admin — e.g. \"PHONICS\", \"Math Fundamentals for Kids\". This is what attaches this page to the right homepage card; it does NOT have to match the Title below.",
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: "title",
            title: "Title",
            type: "string",
            group: "content",
            description: "Heading shown on the page itself. Can be a nicer display name, e.g. \"Phonics Programme\".",
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: "slug",
            title: "Slug",
            type: "slug",
            group: "content",
            description: "URL path under /courses/. Use \"Generate\" from the title — any readable value is fine.",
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
        select: { title: "title", subtitle: "linkedCourseTitle", media: "image" },
    },
});
