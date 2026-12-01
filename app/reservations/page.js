import ReservationBooker from "@/components/ReservationBooker";

export const metadata = {
  title: "Reservations | Aberdare Restaurant Nyali",
  description:
    "Reserve a table at Aberdare Restaurant on Mount Kenya Road, Nyali, Mombasa.",
};

export default function ReservationsPage() {
  return (
    <main className="reserve-page">
      <ReservationBooker />
    </main>
  );
}
