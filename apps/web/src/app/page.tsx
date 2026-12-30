import { LocationPicker } from "../features/location/LocationPicker";
import { Footer } from "@/components/ui/Footer";
import { Header } from "@/components/ui/Header";
import { FadeInWhenClear, Globe } from "@/features/globe/Globe";

export default function Page() {
  return (
    // main content definition
    <main className="mx-auto h-dvh overflow-hidden max-w-2xl p-6 flex flex-col items-center">

      {/* eyesup header */}
      <Header animate />

      {/* begin / location picker */}
      <FadeInWhenClear>
        <LocationPicker />
      </FadeInWhenClear>

      {/* spinning globe */}
      <Globe />
      
      {/* footer */}
      <Footer />
    
    </main>
  );
}
