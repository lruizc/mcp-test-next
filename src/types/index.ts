export interface MusicQuery {
  intent: 'recommend' | 'search' | 'list' | 'help' | 'unknown';
  genre?: string;
  artist?: string;
  year?: number;
  country?: string;
  mood?: string;
  query: string;
  confidence: number;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  year: number;
  genres: string[];
  description?: string;
  imageUrl?: string;
  source: 'lastfm' | 'itunes' | 'generated';
}

export interface MusicRecommendation {
  success: boolean;
  message: string;
  albums?: Album[];
  intent?: string;
  query?: MusicQuery;
}

export interface MusicResponse {
  success: boolean;
  message: string;
  data?: {
    albums: Album[];
    query: MusicQuery;
  };
}
