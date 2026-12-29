import { MotionConfig } from "motion/react";
import Closing from "../components/closing";
import Coverage from "../components/coverage";
import DistrictMarquee from "../components/districtMarquee";
import Faq from "../components/faq";
import type { Feature } from "../components/featureDialog";
import Footer from "../components/footer";
import Hero from "../components/hero";
import HowItWorks from "../components/howItWorks";
import LandingContribute from "../components/landingcontribute";
import ProductInfo from "../components/productInfo";
import StackedSections from "../components/stackedSections";
import { useScrollReveal } from "../hooks/useScrollReveal";

const Landing = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => {
  const revealRef = useScrollReveal<HTMLDivElement>();

  return (
    <MotionConfig reducedMotion="user">
      <div ref={revealRef}>
        <main id="main-content" className="overflow-x-clip bg-white font-body">
          <Hero onOpenFeature={onOpenFeature} />
          <DistrictMarquee />
          <HowItWorks />
          <ProductInfo />
          <StackedSections id="coverage" under={<Coverage />} over={<LandingContribute onOpenFeature={onOpenFeature} />} />
          <Faq />
          <Closing onOpenFeature={onOpenFeature} />
        </main>

        {/* Carries the closing section's ground up to the footer's rounded corners */}
        <div data-nav-theme="light" className="-mt-px bg-[#F4F6F8] pt-7">
          <Footer onOpenFeature={onOpenFeature} />
        </div>
      </div>
    </MotionConfig>
  );
};

export default Landing;
