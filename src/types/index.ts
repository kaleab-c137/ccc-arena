export type { Route } from "../data";
export type { IconName } from "../components/ui/Icon";
export type { Database } from "./database";

export interface NavItem {
  page: string;
  icon: string;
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

// Aliases for backwards compatibility
export type LegacyGame = Game;
export type LegacyPlayer = Player;
export type LegacyTournament = Tournament;
export type LegacyStreamItem = StreamItem;
export type LegacyCommunityItem = CommunityItem;
