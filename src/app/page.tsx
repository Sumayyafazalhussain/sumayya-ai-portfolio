import Preloader from "@/components/animations/Preloader";
import ClientEffects from "@/components/animations/ClientEffects";
import ScrollProgress from "@/components/ui/ScrollProgress";
import Navbar from "@/components/sections/Navbar";
import Hero from "@/components/sections/Hero";

export default function Home() {
  return (
    <>
      <Preloader />
      <ClientEffects />
      <ScrollProgress />
      <Navbar />
      <main id="main" tabIndex={-1} className="relative z-10 bg-bg outline-none">
        <Hero />
        <div className="h-[150vh]" />
      </main>
    </>
  );
}
