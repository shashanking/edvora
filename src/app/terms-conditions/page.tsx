import type { Metadata } from "next";
import { sanityClient } from "@/src/lib/sanityClient";
import PageHero from "@/src/components/core/PageHero";
import PortableText from "@/src/components/pages/PortableText";
import Footer from "@/src/components/core/Footer";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Addify Academy terms and conditions of use.",
};

export const revalidate = 300;

const query = `*[_type == "footer"][0].tremsAndConditions`;

export default async function TermsConditionsPage() {
  let content: unknown[] | null = null;
  try {
    content = await sanityClient.fetch(query, {}, { cache: "no-store" });
  } catch {
    content = null;
  }

  return (
    <main className="min-h-screen bg-[#FAF9F8]">
      <PageHero
        eyebrow="Legal"
        heading="Terms & Conditions"
        subheading="The rules and guidelines for using our platform."
      />

      <section className="max-w-[860px] mx-auto px-4 md:px-8 py-16 md:py-24">
        {content?.length ? (
          <PortableText value={content as never} />
        ) : (
          <div className="text-center text-gray-500 py-16">
            <p className="text-lg">This page is coming soon.</p>
            <p className="mt-3 text-sm">
              For any questions about our terms, please contact us at{" "}
              <a
                href="mailto:contact@addifyacademy.com"
                className="text-[#1F4FD8] underline"
              >
                contact@addifyacademy.com
              </a>
              .
            </p>
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
