import { BookingDashboard } from "@/components/BookingDashboard";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Bookings",
  robots: { index: false, follow: false },
};

export default function BookingsPage() {
  return <BookingDashboard />;
}
