import Link from "next/link";
import { ChatMount } from "@/components/ChatMount";
import { PublicFooter } from "@/components/PublicFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { salon } from "@/lib/salon";

export const metadata = {
  title: "Academy | The Scissor Room",
  description:
    "Academy courses at The Scissor Room in Zirakpur. Fees are not published.",
};

const courses = [
  { name: "Professional Makeup", duration: "4 weeks" },
  { name: "Professional Hairstyling", duration: "4 weeks" },
  { name: "Basic / Self Makeup", duration: "2 weeks" },
  { name: "Self Hairstyling", duration: "1 week" },
  { name: "All Chemicals", duration: "4 weeks" },
  { name: "Only Hair cuts", duration: "2 weeks" },
  { name: "Only Hair Colour", duration: "4 weeks" },
  { name: "Only Smoothening / Rebounding & Keratin", duration: "4 weeks" },
  { name: "Beauty Treatments & Facial", duration: "3 weeks" },
  { name: "Nail Art & Extensions", duration: "2 weeks" },
];

export default function AcademyPage() {
  return (
    <>
      <SiteHeader />
      <main className="academy-page">
        <section className="academy-hero">
          <div className="shell">
            <p className="kicker">Academy</p>
            <h1 className="display mt-3 text-5xl md:text-7xl">Learn the work of the salon.</h1>
            <p className="mt-4 max-w-2xl text-[var(--muted)]">
              Course names and durations are listed below. Fees are not published. Ask the salon
              on WhatsApp or by phone.
            </p>
          </div>
        </section>

        <section className="section" id="join-academy">
          <div className="shell academy-intro">
            <div>
              <p className="kicker">Welcome</p>
              <h2 className="display mt-3 text-4xl md:text-5xl">Join the academy.</h2>
            </div>
            <p className="text-[var(--muted)]">
              Welcome to The Scissor Room Academy in Zirakpur. The courses are for people who
              want to learn hair and beauty work, whether they are starting out or already
              working in a salon. Ask on WhatsApp or by phone if you want to join.
            </p>
          </div>
        </section>

        <section className="section" id="courses" style={{ background: "var(--bg-soft)" }}>
          <div className="shell">
            <p className="kicker">Courses</p>
            <h2 className="display mt-3 text-4xl md:text-5xl">Course list</h2>
            <p className="mt-4 max-w-2xl text-[var(--muted)]">
              Each course shows its duration. No fee is listed.
            </p>
            <div className="academy-courses">
              {courses.map((course) => (
                <article key={course.name} className="card academy-course">
                  <h3 className="display text-3xl">{course.name}</h3>
                  <p>{course.duration}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="shell academy-contact">
            <div>
              <p className="kicker">Contact</p>
              <h2 className="display mt-3 text-4xl md:text-5xl">Ask the salon.</h2>
              <p className="mt-4 max-w-xl text-[var(--muted)]">
                No academy fee is published. Use the salon’s WhatsApp or phone.
              </p>
            </div>
            <div className="membership-join-actions">
              <a className="btn btn-primary" href={salon.whatsapp} target="_blank" rel="noreferrer">
                Ask on WhatsApp
              </a>
              <a className="btn btn-ghost" href={`tel:${salon.phoneTel}`}>
                Call {salon.phoneDisplay}
              </a>
              <Link className="btn btn-ghost" href="/certification">
                Certification
              </Link>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
      <ChatMount />
    </>
  );
}
