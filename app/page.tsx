import { Navbar } from "@/src/modules/landing/components/Navbar";
import { Hero } from "@/src/modules/landing/components/Hero";
import { Benefits } from "@/src/modules/landing/components/Benefits";
import { HowItWorks } from "@/src/modules/landing/components/HowItWorks";
import { Profiles } from "@/src/modules/landing/components/Profiles";
import { Footer } from "@/src/modules/landing/components/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <Benefits />
        <HowItWorks />
        <Profiles />
      </main>

      <Footer />
    </>
  );
}
