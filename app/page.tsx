import SmoothScroll from "@/components/SmoothScroll";
import Chrome from "@/components/Chrome";
import Hero from "@/components/Hero";
import ScrubSection from "@/components/ScrubSection";
import Treatments from "@/components/Treatments";
import Trust from "@/components/Trust";
import FinalCta from "@/components/FinalCta";

export default function Page() {
  return (
    <SmoothScroll>
      <Chrome />
      <main>
        <Hero />
        <ScrubSection />
        <Treatments />
        <Trust />
        <FinalCta />
      </main>
    </SmoothScroll>
  );
}
