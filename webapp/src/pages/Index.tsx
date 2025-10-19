console.log("📄 [INDEX] Loading Index page module at:", performance.now());

import Navbar from '@/components/Navbar';
console.log("✅ [INDEX] Navbar imported at:", performance.now());
import Hero from '@/components/Hero';
console.log("✅ [INDEX] Hero imported at:", performance.now());
import Features from '@/components/Features';
console.log("✅ [INDEX] Features imported at:", performance.now());
import HowItWorks from '@/components/HowItWorks';
console.log("✅ [INDEX] HowItWorks imported at:", performance.now());
import Security from '@/components/Security';
console.log("✅ [INDEX] Security imported at:", performance.now());
import Footer from '@/components/Footer';
console.log("✅ [INDEX] Footer imported at:", performance.now());

const Index = () => {
  console.log("🔄 [INDEX] Rendering Index page at:", performance.now());
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Security />
      <Footer />
    </div>
  );
};

console.log("✅ [INDEX] Index component defined at:", performance.now());

export default Index;
