import { CategoriesGrid } from "@/components/home/categories-grid";
import { FeaturedEvents } from "@/components/home/featured-events";
import { FeaturedOrganizers } from "@/components/home/featured-organizers";
import { FeaturedSpeakers } from "@/components/home/featured-speakers";
import { Hero } from "@/components/home/hero";
import { Newsletter } from "@/components/home/newsletter";
import { UpcomingEvents } from "@/components/home/upcoming-events";
import { auth } from "@/lib/auth";
import { getFavoriteEventIds } from "@/lib/db/data";

export default async function Home() {
  const session = await auth();

  console.log("session: ", session);
  const isLoggedIn = !!session?.user;
  const favoriteIds = session?.user
    ? await getFavoriteEventIds(session.user.id)
    : [];

  console.log("favoriteIds: ", favoriteIds);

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
