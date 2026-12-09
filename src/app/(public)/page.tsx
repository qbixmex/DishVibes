import type { FC } from "react";
import { HeroSection } from "./(home)/hero-section";
import { DishesSection } from "./(home)/dishes-section";
import { FeaturesSection } from "./(home)/features-section";
import { BookingSection } from "./(home)/booking-section";
import { FeedbackSection } from "./(home)/feedback-section";
import { FAQSection } from "./(home)/faq-section";
import { fetchPublicCategories } from "./(services)";

type Props = Readonly<{
  searchParams: Promise<{ category?: string }>;
}>;

const HomePage: FC<Props> = async ({ searchParams }) => {
  const categories = await fetchPublicCategories();

  return (
    <section className="mb-10">
      <h1 className="visually-hidden">Dish Vibes</h1>
      <HeroSection />
      <DishesSection categories={categories} searchParams={searchParams} />
      <FeaturesSection />
      <BookingSection />
      <FeedbackSection />
      <FAQSection />
    </section>
  );
};

export default HomePage;
