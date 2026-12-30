import { KineticBicycleSection } from "@/components/KineticBicycleSection/KineticBicycleSection";
import { Footer } from "@/components/layout/Footer";
import { CycleParts } from "@/components/sections/CycleParts";
// import { CyclePartsSlider } from "@/components/sections/CyclePartsSlider";
import { ProductShowroom } from "@/components/sections/ProductShowroom";
import { WaveBand } from "@/components/sections/WaveBand";
import { VixenExplodedScrollStory } from "@/components/VixenExplodedScrollStory";
import { VixenScrollStory } from "@/components/VixenScrollStory";

export default function Home() {
  return (
    <>
        <VixenScrollStory />
        <VixenExplodedScrollStory />
        <CycleParts />
        <WaveBand />        
        <ProductShowroom />
        <KineticBicycleSection />      
    </>
  );
}
