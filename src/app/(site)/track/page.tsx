import type { Metadata } from "next";
import { VehicleTracker } from "@/components/vehicle-tracker";

export const metadata: Metadata = {
  title: "Track My Vehicle",
  description: "See the repair status and technician remarks for a car at ProTeam Autoworks UTHM.",
};

export default async function TrackPage({ searchParams }: PageProps<"/track">) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" && /^PT-\d{4}-\d{3,}$/i.test(ref) ? ref.toUpperCase() : "";
  return (
    <div className="wrap min-h-[60svh] py-10 lg:py-16">
      <h1 className="text-4xl sm:text-5xl">Track your vehicle</h1>
      <VehicleTracker key={reference} initialQuery={reference} />
    </div>
  );
}
