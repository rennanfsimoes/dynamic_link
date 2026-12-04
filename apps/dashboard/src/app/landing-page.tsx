import { BentoFeatures } from './landing/BentoFeatures';
import { ComparisonSection } from './landing/ComparisonSection';
import { FinalCtaFooter } from './landing/FinalCtaFooter';
import { HeroPlayground } from './landing/HeroPlayground';
import { Navbar } from './landing/Navbar';
import { PricingSection } from './landing/PricingSection';
import { UseCasesTabs } from './landing/UseCasesTabs';

export function LandingPage() {
  return (
    <div className="min-h-screen w-full bg-[#0B0B0B] text-white">
      <Navbar />
      <main>
        <HeroPlayground />
        <ComparisonSection />
        <BentoFeatures />
        <UseCasesTabs />
        <PricingSection />
        <FinalCtaFooter />
      </main>
    </div>
  );
}
