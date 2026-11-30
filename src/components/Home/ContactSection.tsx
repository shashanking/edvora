"use client";

import emailjs from "@emailjs/browser";
import { Loader } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

interface ContactFormData {
  firstName: string;
  phone: string;
  whatsapp: string;
  email: string;
  age: string;
  subject: string;
  message: string;
}

type ContactContent = {
  title: string;
  description: string;
  callDescription: string;
  phone: string;
  emailDescription: string;
  email: string;
};

const subjects = [
  "Phonics",
  "Spoken English",
  "English Programme for Kids",
  "Math",
  "Science",
  "Business English (Adults)",
  "IELTS Preparation",
  "General Inquiry",
  "Other",
];

const FALL_BACK_CONTENT = {
  title: "Let’s get in touch",
  description:
    "Contact us to share your thoughts, ask questions, or explore opportunities to learn and grow together.",
  callDescription:
    "Contact us to share your thoughts, ask questions, or explore opportunities to learn and grow together.",
  phone: "+91 93303 88153",
  emailDescription:
    "Contact us to share your thoughts, ask questions, or explore opportunities to learn and grow together.",
  email: "contact@addifyacademy.com",
};

export default function ContactSection() {
  const [formData, setFormData] = useState<ContactFormData>({
    firstName: "",
    phone: "",
    whatsapp: "",
    email: "",
    age: "",
    subject: "",
    message: "",
  });
  const [content, setContent] = useState<ContactContent | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const contentRes = await fetch("/api/contact");
        if (!contentRes.ok) {
          throw new Error("Failed to load Overview content");
        }

        const contentData = (await contentRes.json()) as ContactContent;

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

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const sendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await emailjs.sendForm(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
        formRef.current!,
        process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!,
      );

      setSuccess(true);
      setFormData({
        firstName: "",
        phone: "",
        whatsapp: "",
        email: "",
        age: "",
        subject: "",
        message: "",
      });
      formRef.current?.reset();
    } catch (err) {
      setError("Something went wrong. Please try again.");
      toast.error("Failed to send message. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="contact" className="w-full min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 md:py-16 lg:py-20 px-4">
      <div className="max-w-7xl mx-auto border-2 bg-gradient-to-r from-[#2C52BF] to-[#3CA7E9] rounded-[2rem] md:rounded-[3rem] p-1">
        <div className="bg-white rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 lg:p-16 shadow-lg">
          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12 lg:gap-16">
            {/* LEFT – FORM */}
            <div>
              <h2 className="text-[#2B2B2B] mb-3 md:mb-6 font-poppins font-bold text-[20px] sm:text-[22px] md:text-2xl lg:text-3xl leading-tight md:text-center uppercase tracking-normal">
                {content?.title?.split(" ")?.map((word, index) => (
                  <span
                    key={index}
                    className={`${index === content?.title?.split(" ")?.length - 1 ? "text-[#1F4FD8]" : ""}`}
                  >
                    {word}{" "}
                  </span>
                )) ??
                  FALL_BACK_CONTENT?.title?.split(" ")?.map((word, index) => (
                    <span
                      key={index}
                      className={`${index === FALL_BACK_CONTENT?.title?.split(" ")?.length - 1 ? "text-[#1F4FD8]" : ""}`}
                    >
                      {word}{" "}
                    </span>
                  ))}
              </h2>

              <p className="text-[#4D4D4D] mb-6 md:mb-10 font-nunito-sans text-[12px] sm:text-[13px] md:text-base leading-relaxed">
                {content?.description ?? FALL_BACK_CONTENT?.description}
              </p>

              {success ? (
                <div className="rounded-2xl md:rounded-3xl border-2 border-[#D4D4D4] px-6 py-10 md:py-14 text-center">
                  <p className="font-poppins font-bold text-[#1F4FD8] text-xl md:text-2xl mb-2">
                    Thank you!
                  </p>
                  <p className="text-[#4D4D4D] font-nunito-sans text-sm md:text-base leading-relaxed mb-6">
                    We've received your enquiry and will get back to you within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSuccess(false)}
                    className="font-poppins font-semibold text-[#1F4FD8] hover:text-[#102A72] transition-colors text-sm md:text-base"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form ref={formRef} onSubmit={sendEmail} className="space-y-4 md:space-y-5">
                  <input
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="Child's Full Name"
                    className="input-field border border-[#D4D4D4] rounded-full outline-none py-2.5 md:py-2 pl-4 md:pl-5 pr-1.5 font-nunito-sans text-xs md:text-sm leading-tight text-[#4D4D4D] w-full"
                    required
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Parent's Phone Number"
                      className="input-field border border-[#D4D4D4] rounded-full outline-none py-2.5 md:py-2 pl-4 md:pl-5 pr-1.5 font-nunito-sans text-xs md:text-sm leading-tight text-[#4D4D4D]"
                      required
                    />
                    <input
                      name="whatsapp"
                      value={formData.whatsapp}
                      onChange={handleChange}
                      placeholder="WhatsApp Number"
                      className="input-field border border-[#D4D4D4] rounded-full outline-none py-2.5 md:py-2 pl-4 md:pl-5 pr-1.5 font-nunito-sans text-xs md:text-sm leading-tight text-[#4D4D4D]"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      name="age"
                      type="number"
                      min="1"
                      max="120"
                      value={formData.age}
                      onChange={handleChange}
                      placeholder="Child's Age"
                      className="input-field border border-[#D4D4D4] rounded-full outline-none py-2.5 md:py-2 pl-4 md:pl-5 pr-1.5 font-nunito-sans text-xs md:text-sm leading-tight text-[#4D4D4D]"
                      required
                    />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Email ID"
                      className="input-field border border-[#D4D4D4] rounded-full outline-none py-2.5 md:py-2 pl-4 md:pl-5 pr-1.5 font-nunito-sans text-xs md:text-sm leading-tight text-[#4D4D4D]"
                      required
                    />
                  </div>

                  <select
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="input-field border border-[#D4D4D4] rounded-full outline-none p-2 flex justify-between items-center font-nunito-sans text-sm leading-none text-[#4D4D4D] opacity-50 w-full"
                    required
                  >
                    <option value="" disabled>
                      Subject
                    </option>
                    {subjects.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>

                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={6}
                    placeholder="Message (optional)"
                    className="w-full px-4 md:px-6 py-3 md:py-4 border-2 rounded-2xl md:rounded-3xl focus:outline-none resize-none border-[#D4D4D4] outline-none font-nunito-sans text-xs md:text-sm leading-tight text-[#4D4D4D]"
                  />

                  {error ? (
                    <p className="text-red-600 font-nunito-sans text-xs md:text-sm">{error}</p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={loading}
                    className="group w-full md:w-auto bg-[#FFC83D] hover:bg-yellow-500 px-10 py-4 rounded-full shadow-lg flex items-center justify-center gap-3 disabled:opacity-70"
                  >
                    {loading ? (
                      <Loader className="text-[#023047] animate-spin" />
                    ) : (
                      <>
                        <span className="font-poppins font-semibold text-[#2B2B2B] text-[16px] md:text-xl leading-6">
                          Send
                        </span>
                        <img loading="lazy" src="paper-plane.png" alt="" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            <div className="h-0.5 w-full max-w-[320px] md:w-0.5 md:h-105 rounded-[6px] md:bg-linear-to-t bg-linear-to-l from-[#FFFFFF00] to-[#1F4FD8]"></div>

            {/* RIGHT – CONTACT INFO */}
            <div className="md:h-[420px]">
              {/* CALL */}
              <div className="mb-6 md:mb-12">
                <h3 className="text-[#1F4FD8] mb-3 md:mb-6 font-poppins font-bold text-[24px] sm:text-[28px] md:text-[36px] lg:text-[48px] leading-tight">
                  Call Us
                </h3>

                <p className="text-[#4D4D4D] mb-3 md:mb-6 font-nunito-sans text-[10px] sm:text-[11px] md:text-sm lg:text-base leading-relaxed">
                  {content?.callDescription ??
                    FALL_BACK_CONTENT?.callDescription}
                </p>

                <a className="flex items-center gap-2 md:gap-3 text-[#1F4FD8] font-semibold text-[12px] sm:text-[14px] md:text-lg lg:text-xl">
                  <div className="w-5 h-5 sm:w-6 sm:h-6 md:w-10 md:h-10 rounded-full flex items-center justify-center font-poppins font-bold text-sm leading-tight">
                    <img loading="lazy" src="./phone-fill.png" alt="" />
                  </div>
                  <span className="text-[#1F4FD8]">
                    {FALL_BACK_CONTENT?.phone}
                  </span>
                </a>
              </div>

              {/* EMAIL */}
              <div>
                <h3 className="text-[#1F4FD8] mb-3 md:mb-6 font-poppins font-bold text-[24px] sm:text-[28px] md:text-[36px] lg:text-[48px] leading-tight">
                  Email
                </h3>

                <p className="text-[#4D4D4D] mb-3 md:mb-6 font-nunito-sans text-[10px] sm:text-[11px] md:text-sm lg:text-base leading-relaxed">
                  {content?.emailDescription ??
                    FALL_BACK_CONTENT?.emailDescription}
                </p>

                <a className="flex items-center gap-2 md:gap-3 text-blue-600 font-semibold text-[12px] sm:text-[14px] md:text-lg lg:text-xl hover:text-blue-700">
                  <div className="w-5 h-5 sm:w-6 sm:h-6 md:w-10 md:h-10 rounded-full flex items-center justify-center font-poppins font-bold text-sm leading-tight">
                    <img loading="lazy" src="./outline-email.png" alt="" />
                  </div>
                  <span className="text-[#1F4FD8]">
                    {content?.email ?? FALL_BACK_CONTENT?.email}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
