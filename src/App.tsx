/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Overlays, Navbar, Hero, Expertise, FeaturedSection, Footer } from "./components/VektComponents";

const AppContent = () => {
  return (
    <div className="relative min-h-screen bg-[#FDFCFB] selection:bg-black selection:text-white">
      <Overlays />
      <Navbar />
      
      <main>
        {/* Simple vertical flow for a professional look */}
        <Hero />
        <Expertise />
        <FeaturedSection />
        <Footer />
      </main>
    </div>
  );
};

export default function App() {
  return <AppContent />;
}







