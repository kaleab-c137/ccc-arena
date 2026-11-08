export type Page =
  | "Home"
  | "Discover Games"
  | "GameGuide AI"
  | "Players"
  | "Looking for Group"
  | "Tournaments"
  | "Live"
  | "Communities"
  | "Messages"
  | "Developer Hub"
  | "Profile"
  | "Admin";

export type IconName =
  | "home"
  | "compass"
  | "sparkles"
  | "users"
  | "group"
  | "trophy"
  | "live"
  | "community"
  | "message"
  | "code"
  | "search"
  | "bell"
  | "settings"
  | "chevron"
  | "play"
  | "arrow"
  | "plus"
  | "clock"
  | "location"
  | "gamepad"
  | "filter"
  | "send"
  | "shield"
  | "menu"
  | "close"
  | "check"
  | "eye"
  | "chart"
  | "upload"
  | "telegram";

export interface NavItem {
  page: Page;
  icon: IconName;
}

export interface Game {
  title: string;
  genre: string;
  players: string;
  image: string;
  accent: string;
}

export interface Player {
  name: string;
  game: string;
  match: number;
  color: string;
  initials: string;
  online: boolean;
}

export interface Tournament {
  title: string;
  game: string;
  date: string;
  prize: string;
  teams: string;
  image: string;
}

export interface StreamItem {
  title: string;
  streamer: string;
  viewers: string;
  image: string;
  language: string;
}

export interface CommunityItem {
  name: string;
  description: string;
  members: string;
  image: string;
  initials: string;
}
