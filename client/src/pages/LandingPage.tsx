import { useState } from 'react';
import { FeaturedCategories } from '../components/landing/FeaturedCategories';
import { FeaturedFreelancers } from '../components/landing/FeaturedFreelancers';
import { FeaturedJobs } from '../components/landing/FeaturedJobs';
import { Hero } from '../components/landing/Hero';
import { HowItWorks } from '../components/landing/HowItWorks';
import { JoinCta } from '../components/landing/JoinCta';
import { Testimonials } from '../components/landing/Testimonials';
import { WhyChooseWorkSphere } from '../components/landing/WhyChooseWorkSphere';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';

export function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const scrollToJobs = () => {
    document.getElementById('featured-jobs')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <Hero
          searchQuery={searchQuery}
          onSearchChange={(val) => {
            setSearchQuery(val);
            if (selectedCategory) setSelectedCategory(null);
          }}
          onSearchSubmit={scrollToJobs}
        />
        <FeaturedCategories
          onSelectCategory={(category) => {
            setSelectedCategory(category);
            setSearchQuery('');
            scrollToJobs();
          }}
        />
        <HowItWorks />
        <FeaturedJobs
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          onClearFilters={() => {
            setSearchQuery('');
            setSelectedCategory(null);
          }}
        />
        <FeaturedFreelancers />
        <WhyChooseWorkSphere />
        <Testimonials />
        <JoinCta />
      </main>
      <Footer />
    </div>
  );
}
