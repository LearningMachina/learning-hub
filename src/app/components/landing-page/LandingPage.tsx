"use client";

import About from "@/app/components/landing-page/About/About";
import CallToAction from "@/app/components/landing-page/call-to-action";
//import ContentSection from '@/app/components/landing-page/content-1';
import Faq from "@/app/components/landing-page/Faq/Faq";
import Features from "@/app/components/landing-page/features-1";
import Footer from "@/app/components/landing-page/Footer/Footer";
import HeroSection from "@/app/components/landing-page/hero-section";
import AOS from "aos";
import "aos/dist/aos.css"; // You can also use <link> for styles
import { useEffect } from "react";
//import ResponsiveNav from './Navbar/ResponsiveNav';
//import Price from '@/app/components/landing-page/Price/Price';
import RecentImage from "@/app/components/landing-page/RecentImage/RecentImage";
//import Review from '@/app/components/landing-page/Review/Review';

export default function LandingPage() {
  useEffect(() => {
    const initAOS = async () => {
      await import("aos");
      AOS.init({
        duration: 1000,
        easing: "ease",
        once: true,
        anchorPlacement: "top-bottom",
      });
    };
    initAOS();
  }, []);

  return (
    <>
      <HeroSection />
      <Features />
      {/*<ContentSection />*/}
      {/*<CallToAction />*/}
      {/*<RecentImage />*/}
      <About />
      {/*<Price />*/}
      {/*<Review />*/}
      <Faq />
      <Footer />
    </>
  );
}
