import { Hero } from "@/components/home/hero"
import { PopularSports } from "@/components/home/popular-sports"
import { UpcomingMatches } from "@/components/home/upcoming-matches"
import { LiveStatsGrid } from "@/components/home/live-stats-grid"
import { SoccerHighlights } from "@/components/home/soccer-highlights"
import { FeaturedRaces } from "@/components/home/featured-races"
import { CricketHighlights } from "@/components/home/cricket-highlights"

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Hero />
      <LiveStatsGrid />
      <PopularSports />
      <SoccerHighlights />
      <FeaturedRaces />
      <CricketHighlights />
      <UpcomingMatches />
    </div>
  )
}
