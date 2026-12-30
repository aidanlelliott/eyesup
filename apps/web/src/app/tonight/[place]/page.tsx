import Link from "next/link";
import { notFound } from "next/navigation";
import { FaArrowLeft } from "react-icons/fa6";
import { Footer } from "@/components/ui/Footer";
import { Header } from "@/components/ui/Header";
import { Globe } from "@/features/globe/Globe";
import { getCity } from "@/lib/cities";

export default async function LocationResult({
  params,
}: {
  params: Promise<{ place: string }>;
}) {
  const { place } = await params;
  const city = getCity(place);
  if (!city) notFound();
  return (
    // main content definition
    <main className="mx-auto min-h-dvh max-w-2xl p-6 flex flex-col items-center">

      {/* eyesup header */}
      <Header fadeOut />

      {/* return to search */}
      <Link href="/" className="glass fixed left-6 top-6 flex items-center gap-2 px-4 py-2 font-semibold leading-tight hover:text-3 transition-colors">
        <FaArrowLeft aria-hidden className="h-4 w-4" />
        search
      </Link>

      {/* globe zoomed in on the city */}
      <Globe name={city.name} lat={city.lat} lon={city.lon} />
      <p className="sr-only">{city.name}</p>
      
      {/* footer */}
      <Footer />
          
    </main>
  );
}
