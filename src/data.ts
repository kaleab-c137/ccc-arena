export const IMG = {
  hero: "/media/hero.jpg",
  gamer: "/media/gamer.jpg",
  arcade: "/media/arcade.jpg",
  controller: "/media/controller.jpg",
  keyboard: "/media/keyboard.jpg",
  addis: "/media/addis.jpg",
  city: "/media/city.jpg",
  setup: "/media/setup.jpg",
};

export type Route =
  | "home"
  | "games"
  | "guide"
  | "players"
  | "lfg"
  | "tournaments"
  | "live"
  | "communities"
  | "messages"
  | "developers"
  | "profile"
  | "admin";

export const ROUTES: { id: Route; path: string; label: string; short: string; blurb: string }[] = [
  { id: "home", path: "/", label: "Home", short: "Home", blurb: "Season 03 and what's on tonight" },
  {
    id: "games",
    path: "/games",
    label: "Discover games",
    short: "Games",
    blurb: "The catalogue, filtered your way",
  },
  {
    id: "guide",
    path: "/guide",
    label: "GameGuide AI",
    short: "Guide",
    blurb: "Picks for your style and your machine",
  },
  {
    id: "players",
    path: "/players",
    label: "Players",
    short: "Players",
    blurb: "Teammates across Ethiopia",
  },
  {
    id: "lfg",
    path: "/lfg",
    label: "Looking for group",
    short: "Squads",
    blurb: "Open lobbies, live seats",
  },
  {
    id: "tournaments",
    path: "/tournaments",
    label: "Tournaments",
    short: "Events",
    blurb: "Brackets, prize pools, venues",
  },
  {
    id: "live",
    path: "/live",
    label: "Live streams",
    short: "Live",
    blurb: "Matches and casters on air",
  },
  {
    id: "communities",
    path: "/communities",
    label: "Communities",
    short: "Hubs",
    blurb: "City and game hubs",
  },
  {
    id: "messages",
    path: "/messages",
    label: "Messages",
    short: "Chat",
    blurb: "Direct and public chat",
  },
  {
    id: "developers",
    path: "/developers",
    label: "Developer hub",
    short: "Devs",
    blurb: "Ship your game to players",
  },
  {
    id: "profile",
    path: "/profile",
    label: "Profile",
    short: "Profile",
    blurb: "Your record and your games",
  },
  {
    id: "admin",
    path: "/admin",
    label: "Admin console",
    short: "Admin",
    blurb: "Reports, queues, activity",
  },
];

export const PRIMARY_NAV: Route[] = ["home", "games", "lfg", "tournaments", "live", "guide"];

export type Game = {
  name: string;
  genre: string;
  category: "Competitive" | "Indie ET" | "Strategy" | "Mobile" | "RPG";
  players: string;
  rating: number;
  platforms: ("PC" | "Mobile" | "Console")[];
  publisher: string;
  image: string;
  tags: string[];
  hardware: ("phone" | "laptop" | "pc" | "console")[];
};

export const GAMES: Game[] = [
  {
    name: "Valorant",
    genre: "Tactical shooter",
    category: "Competitive",
    players: "6.2K",
    rating: 4.7,
    platforms: ["PC"],
    publisher: "Riot Games",
    image: IMG.setup,
    tags: ["competitive", "team", "aim"],
    hardware: ["pc", "laptop"],
  },
  {
    name: "Apex Legends",
    genre: "Battle royale",
    category: "Competitive",
    players: "4.1K",
    rating: 4.5,
    platforms: ["PC", "Console"],
    publisher: "Respawn",
    image: IMG.gamer,
    tags: ["competitive", "team", "fast"],
    hardware: ["pc", "console"],
  },
  {
    name: "EA FC 25",
    genre: "Football",
    category: "Competitive",
    players: "5.8K",
    rating: 4.4,
    platforms: ["PC", "Console", "Mobile"],
    publisher: "EA Sports",
    image: IMG.arcade,
    tags: ["competitive", "casual", "sports"],
    hardware: ["console", "pc", "phone"],
  },
  {
    name: "Kiros: Origins",
    genre: "Action RPG",
    category: "Indie ET",
    players: "1.3K",
    rating: 4.8,
    platforms: ["PC"],
    publisher: "Blue Nile Interactive",
    image: IMG.addis,
    tags: ["story", "solo", "explore"],
    hardware: ["pc", "laptop"],
  },
  {
    name: "PUBG Mobile",
    genre: "Battle royale",
    category: "Mobile",
    players: "9.4K",
    rating: 4.3,
    platforms: ["Mobile"],
    publisher: "Krafton",
    image: IMG.controller,
    tags: ["competitive", "team", "fast"],
    hardware: ["phone"],
  },
  {
    name: "Gebeta Wars",
    genre: "Turn-based strategy",
    category: "Indie ET",
    players: "820",
    rating: 4.6,
    platforms: ["PC", "Mobile"],
    publisher: "Lalibela Labs",
    image: IMG.city,
    tags: ["strategy", "casual", "solo"],
    hardware: ["phone", "laptop", "pc"],
  },
  {
    name: "Age of Empires IV",
    genre: "Real-time strategy",
    category: "Strategy",
    players: "1.9K",
    rating: 4.5,
    platforms: ["PC"],
    publisher: "Xbox Game Studios",
    image: IMG.keyboard,
    tags: ["strategy", "competitive", "solo"],
    hardware: ["pc"],
  },
  {
    name: "Genshin Impact",
    genre: "Open-world RPG",
    category: "RPG",
    players: "3.6K",
    rating: 4.4,
    platforms: ["PC", "Mobile", "Console"],
    publisher: "HoYoverse",
    image: IMG.hero,
    tags: ["story", "explore", "casual"],
    hardware: ["phone", "pc", "console"],
  },
];

export const PLAYERS = [
  {
    name: "NovaET",
    game: "Valorant",
    rank: "Immortal 1",
    style: "Competitive",
    city: "Addis Ababa",
    match: 94,
    online: true,
    tone: "#a3e635",
  },
  {
    name: "Kiro",
    game: "Apex Legends",
    rank: "Master",
    style: "Competitive",
    city: "Adama",
    match: 88,
    online: true,
    tone: "#8b5cf6",
  },
  {
    name: "Mika",
    game: "EA FC 25",
    rank: "Division 2",
    style: "Casual",
    city: "Hawassa",
    match: 81,
    online: false,
    tone: "#f97316",
  },
  {
    name: "Rift",
    game: "PUBG Mobile",
    rank: "Conqueror",
    style: "Competitive",
    city: "Bahir Dar",
    match: 77,
    online: true,
    tone: "#38bdf8",
  },
  {
    name: "Selam",
    game: "Genshin Impact",
    rank: "AR 58",
    style: "Casual",
    city: "Addis Ababa",
    match: 72,
    online: true,
    tone: "#f472b6",
  },
  {
    name: "Abel_K",
    game: "Age of Empires IV",
    rank: "Diamond",
    style: "Competitive",
    city: "Mekelle",
    match: 69,
    online: false,
    tone: "#facc15",
  },
];

export type Lobby = {
  id: number;
  title: string;
  game: string;
  mode: string;
  rank: string;
  voice: "Voice required" | "Voice optional" | "Text only";
  filled: number;
  size: number;
  host: string;
};

export const LOBBIES: Lobby[] = [
  {
    id: 1,
    title: "Ranked climb, no tilt",
    game: "Valorant",
    mode: "Competitive",
    rank: "Diamond+",
    voice: "Voice required",
    filled: 3,
    size: 5,
    host: "NovaET",
  },
  {
    id: 2,
    title: "Trios after work",
    game: "Apex Legends",
    mode: "Ranked trios",
    rank: "Platinum+",
    voice: "Voice optional",
    filled: 2,
    size: 3,
    host: "Kiro",
  },
  {
    id: 3,
    title: "Pro Clubs night",
    game: "EA FC 25",
    mode: "Pro Clubs",
    rank: "Any",
    voice: "Voice required",
    filled: 7,
    size: 11,
    host: "Mika",
  },
  {
    id: 4,
    title: "Chicken dinner run",
    game: "PUBG Mobile",
    mode: "Squad TPP",
    rank: "Ace+",
    voice: "Voice optional",
    filled: 3,
    size: 4,
    host: "Rift",
  },
  {
    id: 5,
    title: "Spiral Abyss co-op",
    game: "Genshin Impact",
    mode: "Co-op",
    rank: "AR 45+",
    voice: "Text only",
    filled: 1,
    size: 4,
    host: "Selam",
  },
];

export const EVENTS = [
  {
    name: "Addis Masters",
    game: "Valorant · 5v5",
    date: "28 Jun",
    status: "Registration open",
    venue: "Millennium Hall",
    prize: "150,000",
    teams: 26,
    cap: 32,
    image: IMG.arcade,
  },
  {
    name: "Horn of Africa Open",
    game: "EA FC 25 · 1v1",
    date: "04 Jul",
    status: "Registration open",
    venue: "Online",
    prize: "60,000",
    teams: 118,
    cap: 128,
    image: IMG.controller,
  },
  {
    name: "Night Shift Series",
    game: "Apex Legends · Trios",
    date: "Live now",
    status: "In progress",
    venue: "Online",
    prize: "45,000",
    teams: 20,
    cap: 20,
    image: IMG.gamer,
  },
  {
    name: "Hawassa LAN Cup",
    game: "PUBG Mobile · Squads",
    date: "19 Jul",
    status: "Registration open",
    venue: "Hawassa",
    prize: "40,000",
    teams: 9,
    cap: 16,
    image: IMG.city,
  },
];

export const STREAMS = [
  {
    title: "Addis Masters qualifier · Map 2",
    caster: "Caster Hana",
    channel: "CCC Arena",
    game: "Valorant",
    viewers: 4120,
    image: IMG.arcade,
  },
  {
    title: "Immortal ranked with NovaET",
    caster: "NovaET",
    channel: "NovaET",
    game: "Valorant",
    viewers: 1380,
    image: IMG.setup,
  },
  {
    title: "Building Kiros live",
    caster: "Blue Nile Interactive",
    channel: "Studio show",
    game: "Kiros: Origins",
    viewers: 640,
    image: IMG.keyboard,
  },
  {
    title: "Africa scrims, day 3",
    caster: "Kiro",
    channel: "Apex Africa",
    game: "Apex Legends",
    viewers: 910,
    image: IMG.gamer,
  },
  {
    title: "FC weekend league grind",
    caster: "Mika",
    channel: "FIFA Hawassa",
    game: "EA FC 25",
    viewers: 520,
    image: IMG.controller,
  },
];

export const COMMUNITIES = [
  {
    name: "Valorant Addis",
    about: "Ranked stacks and weekly customs",
    members: 4820,
    activity: 92,
    image: IMG.setup,
  },
  {
    name: "Ethio Esports Network",
    about: "Leagues, LANs and team news",
    members: 12400,
    activity: 86,
    image: IMG.arcade,
  },
  {
    name: "FIFA Hawassa Club",
    about: "Weekend league and local cups",
    members: 2150,
    activity: 71,
    image: IMG.controller,
  },
  {
    name: "Indie Devs Ethiopia",
    about: "Games, art, code and playtests",
    members: 1760,
    activity: 64,
    image: IMG.keyboard,
  },
  {
    name: "PUBG Mobile ET",
    about: "Scrims, squads and room cards",
    members: 8930,
    activity: 88,
    image: IMG.gamer,
  },
  {
    name: "Strategy Table",
    about: "AoE, chess and turn-based nights",
    members: 980,
    activity: 47,
    image: IMG.city,
  },
];

export const ACHIEVEMENTS = [
  { name: "Arena Champion", detail: "Won a CCC Arena tournament", unlocked: true },
  { name: "Trusted Teammate", detail: "50 squads with no reports", unlocked: true },
  { name: "Early Adopter", detail: "Joined in Season 01", unlocked: true },
  { name: "Clutch Master", detail: "Won 25 rounds 1v3 or worse", unlocked: false },
  { name: "Community Builder", detail: "Started a hub with 500 members", unlocked: false },
];

export const TELEGRAM = "https://t.me/ccc_arena_payment_bot";
