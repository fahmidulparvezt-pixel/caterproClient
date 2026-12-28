import Hero from "@/components/home/Hero";
import Categories from "@/components/home/Categories";
import FeaturedPackages from "@/components/home/FeaturedPackages";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChoose from "@/components/home/WhyChoose";
import Testimonials from "@/components/home/Testimonials";
import Faq from "@/components/home/Faq";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Categories />
      <FeaturedPackages />
      <HowItWorks />
      <WhyChoose />
      <Testimonials />
      <Faq />
    </>
  );
}