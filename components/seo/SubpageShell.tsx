"use client";

import { ModalProvider } from "@/components/forms/ModalProvider";
import { AiGuideProvider } from "@/context/AiGuideContext";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AlixChatDrawer } from "@/components/AlixChatDrawer";
import { AlixLauncher } from "@/components/seo/AlixLauncher";

/**
 * Chrome for the solution and case study pages: the same header, footer,
 * enquiry modals and Alix drawer as the home page, without the home page's
 * scroll choreography. Header anchors point back to "/".
 */
export function SubpageShell({ children }: { children: React.ReactNode }) {
  return (
    <ModalProvider>
      <AiGuideProvider>
        <Header base="/" />
        <main id="main">
          <div id="top" />
          {children}
        </main>
        <Footer />
        <AlixLauncher />
        <AlixChatDrawer />
      </AiGuideProvider>
    </ModalProvider>
  );
}
