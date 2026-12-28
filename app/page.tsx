import { BookingForm } from "@/components/BookingForm";
import { ChatMount } from "@/components/ChatMount";
import { ClientFeel } from "@/components/ClientFeel";
import { Hero } from "@/components/Hero";
import { Location } from "@/components/Location";
import { Newsletter } from "@/components/Newsletter";
import { Offers } from "@/components/Offers";
import { Presentation } from "@/components/Presentation";
import { Services } from "@/components/Services";
import { PhoneLink } from "@/components/PhoneLink";
import { SiteHeader } from "@/components/SiteHeader";
import { getGoogleRatings } from "@/lib/google-ratings";
import { salon } from "@/lib/salon";

export default async function Home() {
  const ratings = await getGoogleRatings();

  return (
    <>
      <SiteHeader />
      <main>
        <Hero rating={ratings.rating} reviewCount={ratings.reviewCount} />
        <Services />
        <Presentation />
        <Offers />
        <ClientFeel rating={ratings.rating} reviewCount={ratings.reviewCount} />
        <Newsletter />
        <BookingForm />
        <Location />
      </main>
      <footer className="site-footer border-t py-10" style={{ borderColor: "var(--line)" }}>
        <div className="shell flex flex-col gap-3 text-sm text-[var(--muted)] md:flex-row md:items-center md:justify-between">
          <p>The Scissor Room · Zirakpur</p>
          <p className="footer-links">
            <PhoneLink />
            <span aria-hidden="true">·</span>
            <a href={salon.instagram} target="_blank" rel="noreferrer">
              Instagram
            </a>
            <span aria-hidden="true">·</span>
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
