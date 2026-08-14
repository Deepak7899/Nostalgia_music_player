export interface Track {
  id: string;
  title: string;
  artist: string;
  film: string;
  year: number;
  duration?: string;
  src: string;
  tags?: string[];
  language?: string;
}

export interface Playlist {
  id: string;
  name: string;
  tracks: Track[];
}

/**
 * Paste your track list here. One track = one line.
 *
 * Example:
 *   { id: "song-01", title: "Title", artist: "Artist", film: "Film", year: 1975, src: "/song/title.mp3" },
 *
 * Audio files live in public/song/. Set `src` to the file's path from the
 * site root (e.g. "/song/tere-mere-beech-mein.mp3"). The name must match
 * exactly, including the extension. A track with an empty src is skipped and
 * shows a notice telling you to fill it in.
 */
export const playlists: Playlist[] = [
  {
    id: "ishq",
    name: "Ishq",
    tracks: [
      { id: "song-01", title: "Tere Mere Beech Mein", artist: "Lata Mangeshkar, S. P. Balasubrahmanyam", film: "Ek Duuje Ke Liye", year: 1981, src: "/song/song-01.mp3", tags: ["Bollywood", "Romantic"], language: "Hindi" },
      { id: "song-02", title: "O Mere Dil Ke Chain", artist: "Kishore Kumar", film: "Mere Jeevan Saathi", year: 1972, src: "", tags: ["Bollywood", "Romantic"], language: "Hindi" },
      { id: "song-03", title: "Salaam-e-Ishq Meri Jaan", artist: "Lata Mangeshkar", film: "Muqaddar Ka Sikandar", year: 1978, src: "", tags: ["Bollywood", "Romantic"], language: "Hindi" },
      { id: "song-04", title: "Lag Ja Gale", artist: "Lata Mangeshkar", film: "Woh Kaun Thi", year: 1964, src: "", tags: ["Bollywood", "Romantic"], language: "Hindi" },
      { id: "song-05", title: "Panna Ki Tamanna Hai", artist: "Kishore Kumar, Lata Mangeshkar", film: "Alaap", year: 1977, src: "/song/song-05.mp3", tags: ["Bollywood", "Romantic"], language: "Hindi" },
      { id: "song-06", title: "Ankhiyon Ke Jharokhon Se", artist: "Hemlata", film: "", year: 1978, src: "/song/song-06.mp3", tags: ["Bollywood", "Romantic"], language: "Hindi" },
      { id: "song-07", title: "Uyire / Tu Hi Re", artist: "Hariharan & Kavita Krishnamurthy", film: "Bombay", year: 1995, src: "", tags: ["Filmi", "Romantic", "Sufi-influenced", "Ballad"], language: "Hindi" },
    ],
  },
  {
    id: "dard",
    name: "Dard",
    tracks: [
      { id: "song-08", title: "Chitthi Aayi Hai", artist: "Pankaj Udhas", film: "Naam", year: 1986, src: "/song/song-08.mp3", tags: ["Sad", "Missing"], language: "Hindi" },
      { id: "song-09", title: "Chithi Na Koi Sandesh", artist: "Jagjit Singh", film: "", year: 1991, src: "/song/song-09.mp3", tags: ["Ghazal", "Indian Classical"], language: "Hindi" },
      { id: "song-10", title: "Meri Bheegi Bheegi Si", artist: "Kishore Kumar", film: "Anamika", year: 1973, src: "/song/song-10.mp3", tags: ["Bollywood", "Romantic", "Sad"], language: "Hindi" },
      { id: "song-11", title: "Mere Mehboob Qayamat Hogi", artist: "Kishore Kumar", film: "Mr. X in Bombay", year: 1964, src: "/song/song-11.mp3", tags: ["Bollywood", "Sad", "Romantic"], language: "Hindi" },
      { id: "song-12", title: "Aur Is Dil Mein Kya Rakha Hai", artist: "Kumar Sanu", film: "", year: 1992, src: "", tags: ["Bollywood", "Romantic", "Sad"], language: "Hindi" },
      { id: "song-13", title: "Tu Na Jaa Mere Baadshah", artist: "Alka Yagnik, Mohammed Aziz", film: "Khuda Gawah", year: 1992, src: "/song/song-13.mp3", tags: ["Filmi", "Sad", "Arabic-influenced"], language: "Hindi" },
    ],
  },
  {
    id: "yaadein",
    name: "Yaadein",
    tracks: [
      { id: "song-14", title: "Sandeshe Aate Hain", artist: "Sonu Nigam, Roop Kumar Rathod", film: "Border", year: 1997, src: "", tags: ["Bollywood", "Patriotic"], language: "Hindi" },
      { id: "song-15", title: "Teri Ungli Pakad Ke Chala", artist: "Udit Narayan, Jyotsna Hardikar", film: "", year: 1964, src: "/song/song-15.mp3", tags: ["Bollywood", "Mom"], language: "Hindi" },
      { id: "song-16", title: "Kaun Disa Mein Leke Chala Re Batohiya", artist: "Hemlata, Jaspal Singh", film: "Nikaah", year: 1982, src: "/song/song-16.mp3", tags: ["Bollywood", "Folk"], language: "Hindi" },
    ],
  },
];
