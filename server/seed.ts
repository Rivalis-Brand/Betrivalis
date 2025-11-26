import { db } from "./db";
import { sportsEvents, offerwallTasks } from "@shared/schema";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  // Clear existing data
  await db.delete(sportsEvents);
  await db.delete(offerwallTasks);

  // Sample sports events
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const events = [
    // NFL Games
    {
      sport: "NFL",
      league: "NFL Week 12",
      homeTeam: "Kansas City Chiefs",
      awayTeam: "Las Vegas Raiders",
      homeOdds: "1.45",
      awayOdds: "2.80",
      spreadHome: "-7.5",
      spreadAway: "7.5",
      overUnder: "48.5",
      startTime: new Date(now.getTime() + 2 * 60 * 60 * 1000),
      status: "live",
      homeScore: 21,
      awayScore: 14,
      totalPool: "12.5",
    },
    {
      sport: "NFL",
      league: "NFL Week 12",
      homeTeam: "Philadelphia Eagles",
      awayTeam: "Dallas Cowboys",
      homeOdds: "1.65",
      awayOdds: "2.25",
      spreadHome: "-3.5",
      spreadAway: "3.5",
      overUnder: "52.5",
      startTime: tomorrow,
      status: "upcoming",
      totalPool: "8.3",
    },
    {
      sport: "NFL",
      league: "NFL Week 12",
      homeTeam: "San Francisco 49ers",
      awayTeam: "Seattle Seahawks",
      homeOdds: "1.55",
      awayOdds: "2.50",
      spreadHome: "-6.0",
      spreadAway: "6.0",
      overUnder: "46.5",
      startTime: new Date(tomorrow.getTime() + 4 * 60 * 60 * 1000),
      status: "upcoming",
      totalPool: "5.7",
    },
    // NBA Games
    {
      sport: "NBA",
      league: "NBA Regular Season",
      homeTeam: "Los Angeles Lakers",
      awayTeam: "Golden State Warriors",
      homeOdds: "1.90",
      awayOdds: "1.95",
      spreadHome: "-1.5",
      spreadAway: "1.5",
      overUnder: "234.5",
      startTime: new Date(now.getTime() + 30 * 60 * 1000),
      status: "live",
      homeScore: 68,
      awayScore: 72,
      totalPool: "15.2",
    },
    {
      sport: "NBA",
      league: "NBA Regular Season",
      homeTeam: "Boston Celtics",
      awayTeam: "Miami Heat",
      homeOdds: "1.40",
      awayOdds: "3.00",
      spreadHome: "-8.5",
      spreadAway: "8.5",
      overUnder: "218.5",
      startTime: tomorrow,
      status: "upcoming",
      totalPool: "4.1",
    },
    {
      sport: "NBA",
      league: "NBA Regular Season",
      homeTeam: "Denver Nuggets",
      awayTeam: "Phoenix Suns",
      homeOdds: "1.60",
      awayOdds: "2.35",
      spreadHome: "-5.5",
      spreadAway: "5.5",
      overUnder: "225.0",
      startTime: new Date(tomorrow.getTime() + 2 * 60 * 60 * 1000),
      status: "upcoming",
      totalPool: "3.8",
    },
    // Soccer Games
    {
      sport: "SOCCER",
      league: "Premier League",
      homeTeam: "Manchester United",
      awayTeam: "Liverpool",
      homeOdds: "3.20",
      awayOdds: "2.10",
      drawOdds: "3.40",
      startTime: new Date(now.getTime() + 1 * 60 * 60 * 1000),
      status: "live",
      homeScore: 1,
      awayScore: 2,
      totalPool: "22.4",
    },
    {
      sport: "SOCCER",
      league: "La Liga",
      homeTeam: "Real Madrid",
      awayTeam: "Barcelona",
      homeOdds: "2.20",
      awayOdds: "3.10",
      drawOdds: "3.50",
      startTime: nextWeek,
      status: "upcoming",
      totalPool: "18.9",
    },
    {
      sport: "SOCCER",
      league: "Premier League",
      homeTeam: "Arsenal",
      awayTeam: "Chelsea",
      homeOdds: "1.85",
      awayOdds: "4.00",
      drawOdds: "3.60",
      startTime: new Date(tomorrow.getTime() + 6 * 60 * 60 * 1000),
      status: "upcoming",
      totalPool: "7.2",
    },
    // MLB Games
    {
      sport: "MLB",
      league: "MLB Regular Season",
      homeTeam: "New York Yankees",
      awayTeam: "Boston Red Sox",
      homeOdds: "1.75",
      awayOdds: "2.10",
      spreadHome: "-1.5",
      spreadAway: "1.5",
      overUnder: "9.5",
      startTime: tomorrow,
      status: "upcoming",
      totalPool: "2.5",
    },
    // NHL Games
    {
      sport: "NHL",
      league: "NHL Regular Season",
      homeTeam: "Toronto Maple Leafs",
      awayTeam: "Montreal Canadiens",
      homeOdds: "1.55",
      awayOdds: "2.45",
      spreadHome: "-1.5",
      spreadAway: "1.5",
      overUnder: "6.5",
      startTime: tomorrow,
      status: "upcoming",
      totalPool: "1.8",
    },
  ];

  await db.insert(sportsEvents).values(events);
  console.log(`Created ${events.length} sports events`);

  // Sample offerwall tasks
  const tasks = [
    {
      title: "Complete Survey",
      description: "Answer a quick 5-minute survey about your betting preferences to earn crypto.",
      reward: "0.005",
      provider: "SurveyRewards",
      isActive: true,
    },
    {
      title: "Install Partner App",
      description: "Download and register on our partner gaming app to earn bonus crypto.",
      reward: "0.025",
      provider: "GamePartner",
      isActive: true,
    },
    {
      title: "Watch Tutorial Videos",
      description: "Watch 3 educational videos about responsible betting to earn rewards.",
      reward: "0.003",
      provider: "Rivalis",
      isActive: true,
    },
    {
      title: "Refer a Friend",
      description: "Invite a friend to join Rivalis. When they place their first bet, you both earn!",
      reward: "0.05",
      provider: "Rivalis",
      isActive: true,
    },
    {
      title: "Social Media Follow",
      description: "Follow Rivalis on Twitter and Discord to stay updated and earn crypto.",
      reward: "0.002",
      provider: "Rivalis",
      isActive: true,
    },
    {
      title: "Daily Check-in",
      description: "Check in daily to earn small crypto rewards. Streak bonuses available!",
      reward: "0.001",
      provider: "Rivalis",
      isActive: true,
    },
    {
      title: "Complete KYC Verification",
      description: "Verify your identity to unlock higher deposit limits and earn a bonus.",
      reward: "0.1",
      provider: "Rivalis",
      isActive: true,
    },
    {
      title: "Play Free-to-Play Game",
      description: "Try our partner's free prediction game and earn crypto without risking anything.",
      reward: "0.015",
      provider: "GamePartner",
      isActive: true,
    },
  ];

  await db.insert(offerwallTasks).values(tasks);
  console.log(`Created ${tasks.length} offerwall tasks`);

  console.log("Seeding complete!");
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });
