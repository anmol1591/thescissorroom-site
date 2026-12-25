import { BookingForm } from "@/components/BookingForm";
import { ChatMount } from "@/components/ChatMount";
import { ClientFeel } from "@/components/ClientFeel";
import { Hero } from "@/components/Hero";
import { Location } from "@/components/Location";
import { Newsletter } from "@/components/Newsletter";
import { Offers } from "@/components/Offers";
import { Presentation } from "@/components/Presentation";
import { Services } from "@/components/Services";
import { SiteHeader } from "@/components/SiteHeader";
import { salon } from "@/lib/salon";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Services />
        <Presentation />
        <Offers />
        <ClientFeel />
        <Newsletter />
        <BookingForm />
        <Location />
      </main>
      <footer className="border-t py-10" style={{ borderColor: "var(--line)" }}>
        <div className="shell flex flex-col gap-3 text-sm text-[var(--muted)] md:flex-row md:items-center md:justify-between">
          <p>The Scissor Room · Zirakpur</p>
          <p>
            <a href={`tel:${salon.phoneTel}`}>{salon.phoneDisplay}</a>
            {" · "}
            <a href={salon.instagram} target="_blank" rel="noreferrer">
              Instagram
            </a>
            {" · "}
            <a href={salon.youtube} target="_blank" rel="noreferrer">
              YouTube
            </a>
          </p>
        </div>
      </footer>
      <ChatMount />
    </>
  );
}
