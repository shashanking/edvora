import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/src/lib/supabase/server";
import { slugify, type LmsLandingCourse } from "@/src/lib/course-catalog";
import { getCoursePage } from "@/src/lib/coursePage";
import { buildMetadata } from "@/src/lib/seo";
import { organizationSchema, breadcrumbSchema, faqSchema } from "@/src/lib/schema";
import PageHero from "@/src/components/core/PageHero";
import LearnerIntro, { type LearnerHighlight } from "@/src/components/pages/LearnerIntro";
import BlogFaqSection from "@/src/components/pages/BlogFaqSection";
import Footer from "@/src/components/core/Footer";
import Image from "next/image";
import Link from "next/link";

// No generateStaticParams here: this route also reads Supabase (via
// createClient(), which touches cookies()) for the fallback-content path,
// which conflicts with build-time static generation. Rendered on demand
// instead, same effect since dynamicParams defaults to true.
export const revalidate = 300;

// Finds the Supabase course whose title slugifies to the requested slug —
// used when no Sanity coursePage exists yet for this subject, so every
// published course still gets a working page.
async function findCourseBySlug(slug: string): Promise<LmsLandingCourse | null> {
  const supabase = await createClient();
  const { data } = (await supabase
    .from("courses")
    .select("title, description, duration, thumbnail_url, rating, audience, landing_category")
    .eq("status", "published")) as { data: LmsLandingCourse[] | null };

  return (data ?? []).find((c) => slugify(c.title) === slug) ?? null;
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const coursePage = await getCoursePage(slug).catch(() => null);

  if (coursePage) {
    return buildMetadata({
      path: `/courses/${slug}`,
      fallbackTitle: `${coursePage.title} | Addify Academy`,
      fallbackDescription: coursePage.description || coursePage.title,
      seo: {
        metaTitle: coursePage.metaTitle,
        metaDescription: coursePage.metaDescription,
        ogImageUrl: coursePage.ogImageUrl,
      },
    });
  }

  const course = await findCourseBySlug(slug);
  if (!course) return { title: "Course not found", robots: { index: false, follow: false } };

  return buildMetadata({
    path: `/courses/${slug}`,
    fallbackTitle: `${course.title} | Addify Academy`,
    fallbackDescription: course.description,
  });
}

export default async function CoursePage({ params }: PageProps) {
  const { slug } = await params;
  const coursePage = await getCoursePage(slug).catch(() => null);

  if (coursePage) {
    const highlights: LearnerHighlight[] = coursePage.highlights?.length
      ? coursePage.highlights
      : [];

    const faqLd = faqSchema(coursePage.faqs ?? []);
    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        organizationSchema(),
        breadcrumbSchema([
          { name: "Home", url: "/" },
          { name: coursePage.title, url: `/courses/${slug}` },
        ]),
        ...(faqLd ? [faqLd] : []),
      ],
    };

    return (
      <main className="min-h-screen bg-[#FAF9F8]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <PageHero
          eyebrow={coursePage.ageRange}
          heading={coursePage.title}
        />
        <div className="max-w-[820px] mx-auto px-4 md:px-6 py-12 md:py-16">
          {coursePage.imageUrl ? (
            <div className="rounded-[24px] overflow-hidden shadow-[0_20px_60px_rgba(15,60,180,0.15)] mb-8 md:mb-12 relative h-[260px] md:h-[420px]">
              <Image
                src={coursePage.imageUrl}
                alt={coursePage.title}
                fill
                sizes="(max-width: 820px) 100vw, 820px"
                className="object-cover"
              />
            </div>
          ) : null}

          {coursePage.description ? (
            <p className="font-nunito text-[16px] md:text-[18px] text-[#17315F] leading-relaxed mb-8">
              {coursePage.description}
            </p>
          ) : null}

          {highlights.length ? (
            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              {highlights.map((h, i) => (
                <div
                  key={i}
                  className="rounded-[16px] border border-[#0F3CB4]/15 p-5 bg-white shadow-[0_10px_30px_rgba(15,60,180,0.06)]"
                >
                  <p className="font-poppins font-semibold text-[16px] text-[#082A6B] mb-1">
                    {h.title}
                  </p>
                  <p className="font-nunito text-[14px] text-[#17315F]/85 leading-relaxed">
                    {h.description}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          <BlogFaqSection faqs={coursePage.faqs} />

          <div className="mt-12 pt-8 border-t border-[#0F3CB4]/15 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="font-poppins font-semibold text-[#1F4FD8] hover:text-[#102A72] transition-colors"
            >
              ← Back to all programs
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-7 py-3 bg-[#FFC83D] text-[#2B2B2B] rounded-full font-poppins font-semibold shadow-lg transition-all duration-300 hover:scale-105"
            >
              Book a Free Trial Class
            </Link>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  // No Sanity page yet for this subject — fall back to the course's own
  // Supabase data so the page still works, just without the richer content.
  const course = await findCourseBySlug(slug);
  if (!course) notFound();

  const highlights: LearnerHighlight[] = [];

  return (
    <main className="min-h-screen bg-[#FAF9F8]">
      <PageHero heading={course.title} />
      <LearnerIntro
        theme={course.audience === "adult" ? "adult" : "young"}
        description={course.description}
        image={course.thumbnail_url || undefined}
        highlights={highlights}
      />
      <div className="max-w-[820px] mx-auto px-4 md:px-6 pb-12 md:pb-16 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="font-poppins font-semibold text-[#1F4FD8] hover:text-[#102A72] transition-colors"
        >
          ← Back to all programs
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center justify-center px-7 py-3 bg-[#FFC83D] text-[#2B2B2B] rounded-full font-poppins font-semibold shadow-lg transition-all duration-300 hover:scale-105"
        >
          Book a Free Trial Class
        </Link>
      </div>
      <Footer />
    </main>
  );
}
