import { BookingDashboard } from "@/components/BookingDashboard";
import { StaffHeader } from "@/components/StaffHeader";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Bookings",
  robots: { index: false, follow: false },
};

export default function BookingsPage() {
  return (
    <>
      <StaffHeader />
      <BookingDashboard />
    </>
  );
}
