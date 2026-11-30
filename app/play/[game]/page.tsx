import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GAMES, GAME_BY_ID, type GameId } from "@/lib/games";
import { GameRunner } from "@/components/Games";

export function generateStaticParams() {
  return GAMES.map((g) => ({ game: g.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }): Promise<Metadata> {
  const { game } = await params;
  const g = GAME_BY_ID[game as GameId];
  return { title: g ? g.title : "Game" };
}

export default async function GamePage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  if (!GAME_BY_ID[game as GameId]) notFound();
  return <GameRunner id={game as GameId} />;
}
