import { IMG } from "./constants";
import type { CommunityItem, Game, NavItem, Player, Tournament } from "../types";

export const navItems: NavItem[] = [
  { page: "Home", icon: "home" },
  { page: "Discover Games", icon: "compass" },
  { page: "GameGuide AI", icon: "sparkles" },
  { page: "Players", icon: "users" },
  { page: "Looking for Group", icon: "group" },
  { page: "Tournaments", icon: "trophy" },
  { page: "Live", icon: "live" },
  { page: "Communities", icon: "community" },
  { page: "Messages", icon: "message" },
  { page: "Developer Hub", icon: "code" },
];

export const games: Game[] = [
  {
    title: "Apex Legends",
    genre: "Battle Royale",
    players: "184K playing",
    image: IMG.gamer,
    accent: "#ec775c",
  },
  {
    title: "Valorant",
    genre: "Tactical FPS",
    players: "92K playing",
    image: IMG.setup,
    accent: "#8b5cf6",
  },
  {
    title: "Cyber Rally",
    genre: "Racing",
    players: "41K playing",
    image: IMG.arcade,
    accent: "#a3e635",
  },
  {
    title: "Abyss Protocol",
    genre: "Action RPG",
    players: "28K playing",
    image: IMG.keyboard,
    accent: "#4ecdc4",
  },
];

export const discoveryGames: Game[] = [
  ...games,
  {
    title: "Kiros: Origins",
    genre: "Ethiopian Action RPG",
    players: "Local spotlight",
    image: IMG.addis,
    accent: "#a3e635",
  },
  {
    title: "Lucy’s Journey",
    genre: "Narrative Adventure",
    players: "Made in Addis",
    image: IMG.city,
    accent: "#f6c85f",
  },
  {
    title: "Neon Tactics",
    genre: "Strategy",
    players: "14K playing",
    image: IMG.controller,
    accent: "#8b5cf6",
  },
  {
    title: "Zero Hour",
    genre: "Competitive FPS",
    players: "18K playing",
    image: IMG.keyboard,
    accent: "#f45b69",
  },
];

export const players: Player[] = [
  {
    name: "Liya_Nova",
    game: "Valorant · Diamond III",
    match: 96,
    color: "#ad82ff",
    initials: "LN",
    online: true,
  },
  {
    name: "KebedeX",
    game: "Apex · Master",
    match: 91,
    color: "#70d9a8",
    initials: "KX",
    online: true,
  },
  {
    name: "MikaZen",
    game: "FC 25 · Elite",
    match: 87,
    color: "#f9a66f",
    initials: "MZ",
    online: false,
  },
  {
    name: "Ruthless_ET",
    game: "COD · Platinum",
    match: 84,
    color: "#69a8ff",
    initials: "RE",
    online: true,
  },
];

export const tournaments: Tournament[] = [
  {
    title: "Addis Masters Cup",
    game: "Valorant",
    date: "JUN 28",
    prize: "120,000 ETB",
    teams: "28 / 32",
    image: IMG.addis,
  },
  {
    title: "Horn of Africa Open",
    game: "FC 25",
    date: "JUL 04",
    prize: "$2,500",
    teams: "116 / 128",
    image: IMG.controller,
  },
  {
    title: "Night Shift Series",
    game: "Apex Legends",
    date: "JUL 12",
    prize: "$5,000",
    teams: "43 / 60",
    image: IMG.arcade,
  },
];

export const lfgSessions = [
  {
    title: "Ranked push to Diamond",
    game: "Valorant",
    squad: "2 / 5",
    squadCount: 2,
    requirement: "Diamond+",
    host: "Liya_Nova",
    color: "#ad82ff",
    mode: "Ranked",
    gameImage: IMG.gamer,
  },
  {
    title: "Chill trios, good vibes",
    game: "Apex Legends",
    squad: "1 / 3",
    squadCount: 1,
    requirement: "Any rank",
    host: "KebedeX",
    color: "#70d9a8",
    mode: "Casual",
    gameImage: IMG.setup,
  },
  {
    title: "Weekend league grind",
    game: "FC 25",
    squad: "3 / 4",
    squadCount: 3,
    requirement: "Division 2+",
    host: "MikaZen",
    color: "#f9a66f",
    mode: "Ranked",
    gameImage: IMG.arcade,
  },
  {
    title: "Raid: first clear",
    game: "Abyss Protocol",
    squad: "4 / 6",
    squadCount: 4,
    requirement: "Level 40+",
    host: "Ruthless_ET",
    color: "#69a8ff",
    mode: "Casual",
    gameImage: IMG.keyboard,
  },
];

export const liveStreams = [
  {
    title: "Addis Masters: Qualifier 2",
    streamer: "CCC Arena",
    viewers: "12.4K",
    image: IMG.gamer,
    language: "Amharic · English",
  },
  {
    title: "Road to Radiant · Ranked",
    streamer: "Liya_Nova",
    viewers: "2.8K",
    image: IMG.setup,
    language: "English",
  },
  {
    title: "Ethiopian Indie Showcase",
    streamer: "Habesha Games",
    viewers: "1.6K",
    image: IMG.addis,
    language: "Amharic · English",
  },
  {
    title: "Apex Africa Scrims",
    streamer: "KebedeX",
    viewers: "984",
    image: IMG.arcade,
    language: "English",
  },
];

export const communitiesData: CommunityItem[] = [
  {
    name: "Ethio Esports Network",
    description: "Ethiopia’s home for competitive gaming. Find events, teams, and local news.",
    members: "18.2K",
    image: IMG.addis,
    initials: "EE",
  },
  {
    name: "Apex Africa",
    description: "Squads, scrims, coaching and community tournaments across the continent.",
    members: "12.4K",
    image: IMG.gamer,
    initials: "AA",
  },
  {
    name: "Indie Devs Ethiopia",
    description: "A collaborative space for game makers, artists, writers and curious players.",
    members: "4.8K",
    image: IMG.city,
    initials: "ID",
  },
  {
    name: "Valorant Addis",
    description: "Ranked teammates, weekly customs, and a very active LFG community.",
    members: "9.1K",
    image: IMG.setup,
    initials: "VA",
  },
];
