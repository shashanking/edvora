import { sanityClient } from "./sanityClient";

export type CoursePage = {
  _id: string;
  title: string;
  slug: string;
  linkedCourseTitle?: string;
  ageRange?: string;
  imageUrl?: string;
  description?: string;
  highlights?: { title: string; description: string }[];
  faqs?: { question: string; answer: string }[];
  metaTitle?: string;
  metaDescription?: string;
  ogImageUrl?: string;
};

const fields = `
  _id,
  title,
  "slug": slug.current,
  linkedCourseTitle,
  ageRange,
  "imageUrl": image.asset->url,
  description,
  highlights[]{ title, description },
  faqs[]{ question, answer },
  metaTitle,
  metaDescription,
  "ogImageUrl": coalesce(ogImage.asset->url, image.asset->url)
`;

// cache: "no-store" avoids a real bug: Next.js patches the global fetch
// that @sanity/client uses, so without this a query result (including a
// "not found" miss) gets cached indefinitely per exact query+params,
// independent of the page's own `revalidate`. Without it, a course page
// queried before its Sanity doc existed would keep serving that stale
// "not found" result forever, never picking up the real content.
export async function getCoursePage(slug: string): Promise<CoursePage | null> {
  const query = `*[_type == "coursePage" && slug.current == $slug][0]{${fields}}`;
  return (await sanityClient.fetch(query, { slug }, { cache: "no-store" })) ?? null;
}

export async function getCoursePageSlugs(): Promise<string[]> {
  const query = `*[_type == "coursePage" && defined(slug.current)].slug.current`;
  return (await sanityClient.fetch(query, {}, { cache: "no-store" })) ?? [];
}

// Used to resolve each homepage/young-learners/adult-learners course card's
// link to the right coursePage, by matching linkedCourseTitle against the
// LMS course title (see course-catalog.ts's resolveCourseSlug()).
export async function getCourseSlugLinks(): Promise<{ linkedCourseTitle: string; slug: string }[]> {
  const query = `*[_type == "coursePage" && defined(slug.current) && defined(linkedCourseTitle)]{ linkedCourseTitle, "slug": slug.current }`;
  return (await sanityClient.fetch(query, {}, { cache: "no-store" })) ?? [];
}
