import Hero from "@/components/landing/Hero";
import ProductPreview from "@/components/landing/ProductPreview";
import Features from "@/components/landing/Features";
import CTA from "@/components/landing/CTA";

export default function Home() {
  return (
    <main className="overflow-hidden bg-slate-950 text-white">
      <Hero />
      <ProductPreview />
      <Features />
      <CTA />
    </main>
  );
}