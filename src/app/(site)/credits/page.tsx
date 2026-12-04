import type { Metadata } from "next";

export const metadata: Metadata = { title: "Photo credits" };

const photos = [
  ["Car raised in a workshop bay", "Shixart1985", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/", "https://commons.wikimedia.org/wiki/File:Car_repair_in_an_auto_shop_with_tools_and_equipment_present_on_the_floor_and_a_partially_disassembled_vehicle_on_a_lift.jpg"],
  ["Diagnostic tablet under an open bonnet", "Modern Auto Service, Fruitland", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/", "https://commons.wikimedia.org/wiki/File:Electronic_automotive_system_diagnostic.jpg"],
  ["Hands working on a car engine", "Bembety", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/", "https://commons.wikimedia.org/wiki/File:Mechanic_repairing_car_engine.jpg"],
] as const;

export default function CreditsPage() {
  return (
    <div className="wrap max-w-3xl py-12 lg:py-20">
      <h1 className="text-4xl sm:text-5xl">Photo credits</h1>
      <p className="mt-5 text-lg">
        The photographs on this site are stock images from Wikimedia Commons, resized and cropped. They do not show the
        ProTeam workshop, its staff or its customers.
      </p>
      <ul className="mt-8 border-t border-line">
        {photos.map(([title, author, licence, licenceUrl, source]) => (
          <li key={source} className="border-b border-line py-4">
            <a href={source} className="text-link inline-flex min-h-11 items-center">{title}</a>
            <p>By {author}, <a href={licenceUrl} className="text-link inline-flex min-h-11 items-center">{licence}</a></p>
          </li>
        ))}
      </ul>
    </div>
  );
}
