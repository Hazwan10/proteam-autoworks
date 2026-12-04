import type { Metadata } from "next";
import { BookingForm } from "@/components/booking-form";
import { BOOKING_WINDOW_DAYS } from "@/lib/booking-rules";
import { getCatalogue } from "@/lib/catalogue";
import { addDays, todayInMalaysia } from "@/lib/format";

export const metadata: Metadata = {
  title: "Book a Service",
  description: "Choose a service, weekday and drop-off time at ProTeam Autoworks, Block G2, FKMP, UTHM.",
};

export default async function BookPage({ searchParams }: PageProps<"/book">) {
  const { service } = await searchParams;
  const services = await getCatalogue();
  const today = todayInMalaysia();

  return (
    <div className="wrap py-10 lg:py-16">
      {services?.length ? (
        <BookingForm
          services={services}
          initialService={services.find((item) => item.id === service)?.id ?? ""}
          minDate={today}
          maxDate={addDays(today, BOOKING_WINDOW_DAYS)}
        />
      ) : (
        <div role="alert">
          <h1 className="text-4xl sm:text-5xl">Online booking is not available right now</h1>
          <p className="mt-5 text-lg">Reload the page in a minute, or visit Block G2 during opening hours to book in person.</p>
        </div>
      )}
    </div>
  );
}
