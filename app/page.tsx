import { CursorProvider } from "@/components/motion/CursorProvider";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ModalProvider } from "@/components/forms/ModalProvider";
import { AiGuideProvider } from "@/context/AiGuideContext";
import { AiGuideBot } from "@/components/AiGuideBot";
import { AlixChatDrawer } from "@/components/AlixChatDrawer";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

import { Hero } from "@/components/sections/Hero";
import { IdentityStrip } from "@/components/sections/IdentityStrip";
import { PortfolioArchive } from "@/components/portfolio/PortfolioArchive";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Services } from "@/components/sections/Services";
import { Process } from "@/components/sections/Process";
import { ResponsiveShowcase } from "@/components/sections/ResponsiveShowcase";
import { Faq } from "@/components/sections/Faq";
import { Contact } from "@/components/sections/Contact";
import { WaysToWork } from "@/components/sections/WaysToWork";
import { ProofWall } from "@/components/ProofWall";

/**
 * The page.
 *
 * Half the length it was. Six sections came out — a manifesto, a five-point
 * "why work with me", a full technology section, an industries grid, a website
 * audit pitch and a second closing CTA. Every one of them restated something
 * the work or the About section already said better.
 *
 * Colour lands at four planned moments and nowhere else: lime in the marquee,
 * midnight across the archive, coral behind About, and near-black plus cobalt
 * and lime at Contact. The rest is cream and ink so those four register.
 */
export default function Home() {
  return (
    <CursorProvider>
      <ModalProvider>
        <AiGuideProvider>
        <SmoothScroll />
        <ScrollProgress />
        <Header />

        <main id="main">
          {/* 01 — the hero collage */}
          <Hero />

          {/* 02 — lime marquee */}
          <IdentityStrip />

          {/* 03 — the work: midnight wall, every project */}
          <PortfolioArchive />

          {/* 04 — coral moment */}
          <About />

          {/* 04b — the roles behind the work */}
          <Experience />

          {/* 05 — four big words */}
          <Services />

          {/* 06 — how this usually goes */}
          <Process />

          {/* 06b — proof wall: client video review, IG reactions, shipped apps */}
          <ProofWall />

          {/* 07 — craft, on real work (renders once real captures exist) */}
          <ResponsiveShowcase />

          {/* 08 — four questions */}
          <Faq />

          {/* 08b — three engagement tracks, right before the closing ask */}
          <WaysToWork />

          {/* 09 — near-black moment */}
          <Contact />
        </main>

        <Footer />

        {/* The robot companion: sits in the hero, then parks in the margin. */}
        <AiGuideBot />
        <AlixChatDrawer />
        </AiGuideProvider>
      </ModalProvider>
    </CursorProvider>
  );
}
