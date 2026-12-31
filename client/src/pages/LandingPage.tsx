import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Hero } from '../components/landing/Hero';
import { FeaturedCategories } from '../components/landing/FeaturedCategories';

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <FeaturedCategories />
      </main>
      <Footer />
    </div>
  );
}
