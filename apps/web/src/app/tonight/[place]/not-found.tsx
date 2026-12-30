import { Footer } from "@/components/ui/Footer";
import { Header } from "@/components/ui/Header";
import { LocationPicker } from "@/features/location/LocationPicker";

export default function PlaceNotFound() {
  return (
    <main className="mx-auto min-h-dvh max-w-2xl p-6 flex flex-col items-center">

      {/* eyesup header */}
      <Header linkHome />

      {/* message */}
      <p className="mb-6 text-paragraph text-center">we don&apos;t know that place. try another city?</p>

      {/* location picker */}
      <LocationPicker />

      {/* footer */}
      <Footer />

    </main>
  );
}
