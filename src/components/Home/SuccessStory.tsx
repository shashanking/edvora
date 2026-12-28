"use client";

import { useEffect, useState } from "react";

type Testimonial = {
  name: string;
  imageUrl: string;
  rating: number;
  category: string;
  description: string;
  subtitle: string;
  globalIndex?: number;
};

type TestimonialPage = {
  heading: string;
  description: string;
  card: Testimonial[];
};

// Fallback shown when a testimonial has no photo.
const PersonAvatar = () => (
  <div className="h-full w-full rounded-full bg-[#E8EEFB] flex items-center justify-center">
    <svg
      viewBox="0 0 24 24"
      fill="#9DB2E8"
      className="h-3/5 w-3/5"
      aria-hidden="true"
    >
      <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.42 0-8 2.69-8 6v2h16v-2c0-3.31-3.58-6-8-6Z" />
    </svg>
  </div>
);

const TestimonialAvatar = ({ testimonial }: { testimonial: Testimonial }) =>
  testimonial.imageUrl ? (
    <img loading="lazy"       src={testimonial.imageUrl}
      alt={testimonial.name}
      className="h-full w-full object-cover rounded-full"
    />
  ) : (
    <PersonAvatar />
  );

const testimonials: Testimonial[] = [
  {
    name: "Emma White",
    imageUrl: "./Ellipse 8.png",
    rating: 5,
    category: "Mathematics",
    description:
      "My daughter went from failing algebra to getting an A in just 4 months. The personalized attention made all the difference.",
    subtitle: "Parent of a 7-year-old",
  },
  {
    name: "Priya M",
    imageUrl: "Ellipse 10.png",
    rating: 5,
    category: "Professional Skills",
    description:
      "Within 6 months, I went from fumbling in meetings to presenting confidently to C-suite executives.",
    subtitle: "Priya M., Marketing Manager",
  },
  {
    name: "Amir K",
    imageUrl: "Ellipse 5.png",
    rating: 4,
    category: "Science",
    description:
      "Addify Academy's chemistry tutor made complex concepts so simple. I finally understood stoichiometry and aced my GCSE!",
    subtitle: "Amir K., Student, Age 15",
  },
  {
    name: "Sarah L",
    imageUrl: "Ellipse 11.png",
    rating: 5,
    category: "Mathematics",
    description:
      "The weekly progress reports kept me in the loop, and my son's confidence in maths has soared. He now asks to do extra practice on his own!",
    subtitle: "Sarah L., Parent, London",
  },
  {
    name: "Mike Angelo",
    imageUrl: "Ellipse 9.png",
    rating: 4,
    category: "Mathematics",
    description:
      "Sessions fit perfectly around our busy week, and the tutor genuinely cared. My son jumped a full grade level in a single term.",
    subtitle: "Parent of a 12-year-old",
  },
];

const FALL_BACK_CONTENT: TestimonialPage = {
  heading: "Success Stories Across All Subjects",
  description: "What Parents Say",
  card: testimonials,
};

export default function TestimonialSection() {
  const visibleTestimonials = 5;
const centerSlot = Math.floor(visibleTestimonials / 2);
  const [currentIndex, setCurrentIndex] = useState(centerSlot);
  const [content, setContent] = useState<TestimonialPage | null>(null);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const contentRes = await fetch("/api/testimonials");
        if (!contentRes.ok) {
          throw new Error("Failed to load Overview content");
        }

        const contentData = (await contentRes.json()) as TestimonialPage;

        if (!mounted) return;
        setContent(contentData);
      } catch (e: any) {
        if (!mounted) return;
        setContent(null);
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, []);

 const handleNext = () => {
  const total = (content?.card ?? FALL_BACK_CONTENT.card).length;
  setCurrentIndex((prev) => (prev + 1) % total);
};

const handlePrev = () => {
  const total = (content?.card ?? FALL_BACK_CONTENT.card).length;
  setCurrentIndex((prev) => (prev - 1 + total) % total);
};

  const getDisplayedTestimonials = () => {
  const data = content?.card ?? FALL_BACK_CONTENT.card;
  const total = data.length;
  if (total === 0) return [];

  // Showing more slots than there are testimonials forces the same ones to
  // repeat in the row — cap to what's actually available.
  const effectiveVisible = Math.min(visibleTestimonials, total);

  const result = [];

  for (let i = 0; i < effectiveVisible; i++) {
    const offset = i - centerSlot;
    const index = ((currentIndex + offset) % total + total) % total;

    result.push({
      ...data[index],
      globalIndex: index,
      slotIndex: i, // UI slot position
    });
  }

  return result;
};

  const displayedTestimonials = getDisplayedTestimonials();

  return (
    <div className="w-full min-h-screen bg-white py-12 md:py-16 lg:py-20 px-4 relative overflow-hidden">
      {/* Decorative graduation cap */}
      <div className="absolute top-22 md:top-10 right-0 -z-10 pointer-events-none">
        <img loading="lazy" src="./Hat 1.png" alt="" className="w-[90px] md:w-auto" />
      </div>

      {/* Decorative letters */}
      <div className="absolute bottom-5 left-0 text-8xl font-bold">
        <img loading="lazy" src="./ABC1.png" alt="" className="w-32.5 md:w-auto" />
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12 lg:mb-16">
          <h2 className="mb-3 md:mb-4 font-poppins font-bold text-[#2B2B2B] text-[24px] sm:text-[28px] md:text-[40px] lg:text-6xl leading-tight text-center">
            Success <span className="text-[#1F4FD8]">Stories</span> Across All
            Subjects
          </h2>
          <p className="text-[#4D4D4D] font-nunito-sans text-[12px] sm:text-[13px] md:text-base leading-relaxed text-center">
            What Parents Say
          </p>
        </div>

        {/* Avatar row */}
        <div className="flex justify-center items-center gap-2 sm:gap-3 md:gap-4 mb-8 md:mb-12">
          {displayedTestimonials?.map((testimonial, index) => {
            const isActive = testimonial.slotIndex === centerSlot;
            const distanceFromCenter = Math.abs(testimonial.slotIndex - centerSlot);
            return (
              <div
                key={index}
                className={`rounded-full shrink-0 flex items-center justify-center text-3xl transition-all duration-300 overflow-hidden ${
                  isActive
                    ? "h-16 w-16 sm:h-20 sm:w-20 md:w-32 md:h-32 lg:w-40 lg:h-40 border-3 sm:border-4 border-[#1F4FD8]"
                    : distanceFromCenter === 1
                      ? "h-10 w-10 sm:h-12 sm:w-12 md:w-24 md:h-24 lg:w-30 lg:h-30"
                      : "w-6 h-6 sm:w-8 sm:h-8 md:w-16 md:h-16 lg:w-24 lg:h-24"
                }`}
              >
                <TestimonialAvatar testimonial={testimonial} />
              </div>
            );
          })}
        </div>

        {/* Testimonial cards */}
        <div className="flex items-center justify-center overflow-hidden gap-3 md:gap-6 mb-8 md:mb-12">
          {displayedTestimonials?.map((testimonial, index) => {
            const isActive = testimonial.slotIndex === centerSlot;
            return (
              <div
                key={index}
                className={`bg-white w-[180px] sm:w-[220px] md:w-[280px] lg:w-[320px] rounded-xl md:rounded-2xl p-3 sm:p-4 md:p-5 gap-3 md:gap-4 shadow-sm transition-all duration-300 shrink-0 ${isActive ? "border-2 border-blue-600" : "border border-gray-200 opacity-70"}`}
              >
                {/* Card header */}
                <div className="flex items-center gap-2 sm:gap-3 md:gap-4 mb-3 md:mb-6">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-12 md:h-12 lg:w-15 lg:h-15 rounded-full flex items-center justify-center text-2xl overflow-hidden">
                    <TestimonialAvatar testimonial={testimonial} />
                  </div>
                  <div>
                    <h3 className="text-[#2B2B2B] font-poppins text-[12px] sm:text-[14px] md:text-base lg:text-lg leading-tight">
                      {testimonial.name}
                    </h3>
                    <div className="flex gap-1 mt-1">
                      {[...Array(5)].map((_, i) => (
                        <span
                          key={i}
                          className={`text-sm ${
                            i < testimonial.rating
                              ? "text-yellow-400"
                              : "text-gray-300"
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="w-full h-[1px] md:h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#2C52BF] to-transparent mb-3 md:mb-6" />

                {/* Card content */}
                <div>
                  <h4 className="hidden md:block font-semibold text-[#4D4D4D] mb-2 md:mb-3 font-nunito-sans text-sm md:text-base lg:text-lg leading-tight">
                    {testimonial.category}
                  </h4>
                  <p className="text-[#4D4D4D] mb-2 md:mb-4 font-nunito-sans text-[10px] sm:text-[11px] md:text-sm lg:text-base leading-relaxed">
                    {testimonial.description}
                  </p>
                  <p className="text-[#4D4D4D] font-nunito-sans text-[10px] sm:text-[11px] md:text-sm lg:text-base font-bold leading-relaxed">
                    — {testimonial.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-center gap-4">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="w-14 h-14 rounded-full bg-[#1F4FD8] text-white flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Previous testimonials"
          >
            <img loading="lazy" src="./leftArrow.png" alt="" />
          </button>
          <button
            onClick={handleNext}
            disabled={currentIndex === testimonials.length - 1}
            className="w-14 h-14 rounded-full bg-[#1F4FD8] text-white flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Next testimonials"
          >
            <img loading="lazy" src="./rightArrow.png" alt="" />
          </button>
        </div>
      </div>
    </div>
  );
}
