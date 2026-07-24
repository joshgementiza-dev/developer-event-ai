import { auth } from "@/lib/auth";
import { getFavoriteEventIds } from "@/lib/db/data";
import { Hero } from "@/components/home/hero";
import { CategoriesGrid } from "@/components/home/categories-grid";
import { FeaturedEvents } from "@/components/home/featured-events";
import { UpcomingEvents } from "@/components/home/upcoming-events";
import { FeaturedSpeakers } from "@/components/home/featured-speakers";
import { FeaturedOrganizers } from "@/components/home/featured-organizers";
import { Newsletter } from "@/components/home/newsletter";

export default async function Home() {
  const session = await auth();
  const isLoggedIn = !!session?.user;
  const favoriteIds = session?.user ? await getFavoriteEventIds(session.user.id) : [];

  return (
    <>
      <Hero />
      <CategoriesGrid />
      <FeaturedEvents favoriteIds={favoriteIds} isLoggedIn={isLoggedIn} />
      <UpcomingEvents favoriteIds={favoriteIds} isLoggedIn={isLoggedIn} />
      <FeaturedSpeakers />
      <FeaturedOrganizers />
      <Newsletter />
    </>
  );
}
