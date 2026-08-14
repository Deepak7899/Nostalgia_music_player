import { NextResponse } from "next/server";
import { readdir } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

const AUDIO_EXTENSIONS = [".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac"];

export async function GET() {
  const dir = path.join(process.cwd(), "public", "song");
  try {
    const entries = await readdir(dir);
    const songs = entries
      .filter((name) =>
        AUDIO_EXTENSIONS.some((ext) => name.toLowerCase().endsWith(ext)),
      )
      .sort((a, b) => a.localeCompare(b))
      .map((name) => `/song/${name}`);
    return NextResponse.json({ songs });
  } catch {
    return NextResponse.json({ songs: [] });
  }
}
