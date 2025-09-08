import { HfInference } from '@huggingface/inference';
import axios from 'axios';
import { Album, MusicQuery, MusicRecommendation } from '../types';
import { logger } from '../utils/logger';

export class MusicService {
  private hf: HfInference;
  private lastfmApiKey: string;
  private itunesApiBase: string;

  constructor() {
    const hfToken = process.env.HUGGINGFACE_API_TOKEN;
    this.hf = new HfInference(hfToken);
    this.lastfmApiKey = process.env.LASTFM_API_KEY || '';
    this.itunesApiBase = process.env.ITUNES_API_BASE_URL || 'https://itunes.apple.com/search';
  }

  async getRecommendations(query: MusicQuery): Promise<MusicRecommendation> {
    try {
      logger.info(`Getting music recommendations for query: ${JSON.stringify(query)}`);

      // Generate AI-enhanced description for the query
      const enhancedQuery = await this.enhanceQueryWithAI(query);
      
      // Get recommendations from multiple sources
      const albums = await this.fetchMusicRecommendations(enhancedQuery);

      if (albums.length === 0) {
        return {
          success: false,
          message: 'No se encontraron recomendaciones para tu búsqueda. Intenta con otros términos.',
          intent: query.intent
        };
      }

      // Enhance album descriptions with AI
      const enhancedAlbums = await this.enhanceAlbumsWithAI(albums);

      return {
        success: true,
        message: `¡Encontré ${enhancedAlbums.length} recomendaciones perfectas para ti!`,
        albums: enhancedAlbums,
        intent: query.intent,
        query
      };

    } catch (error: any) {
      logger.error('Error getting music recommendations:', error);
      return {
        success: false,
        message: 'Ocurrió un error al buscar recomendaciones. Inténtalo de nuevo.',
        intent: query.intent
      };
    }
  }

  private async enhanceQueryWithAI(query: MusicQuery): Promise<string> {
    try {
      const prompt = `Create a detailed music search query based on: Genre: ${query.genre || 'any'}, Artist: ${query.artist || 'any'}, Year: ${query.year || 'any'}, Country: ${query.country || 'any'}, Mood: ${query.mood || 'any'}. Original query: "${query.query}". Generate specific album or artist names that match this criteria:`;

      const response = await this.hf.textGeneration({
        model: 'microsoft/DialoGPT-medium',
        inputs: prompt,
        parameters: {
          max_new_tokens: 100,
          temperature: 0.7,
          return_full_text: false
        }
      });

      return response.generated_text || query.query;
    } catch (error) {
      logger.warn('AI enhancement failed, using original query:', error);
      return query.query;
    }
  }

  private async fetchMusicRecommendations(searchQuery: string): Promise<Album[]> {
    const albums: Album[] = [];

    try {
      // Try iTunes API first
      const itunesResults = await this.searchItunes(searchQuery);
      albums.push(...itunesResults);

      // If not enough results, add some curated recommendations
      if (albums.length < 3) {
        const curatedAlbums = this.getCuratedRecommendations(searchQuery);
        albums.push(...curatedAlbums);
      }

      // Limit to 5 recommendations
      return albums.slice(0, 5);
    } catch (error) {
      logger.error('Error fetching music recommendations:', error);
      // Return curated recommendations as fallback
      return this.getCuratedRecommendations(searchQuery).slice(0, 3);
    }
  }

  private async searchItunes(query: string): Promise<Album[]> {
    try {
      const response = await axios.get(this.itunesApiBase, {
        params: {
          term: query,
          media: 'music',
          entity: 'album',
          limit: 10
        },
        timeout: 5000
      });

      return response.data.results.map((item: any) => ({
        id: `itunes-${item.collectionId}`,
        title: item.collectionName,
        artist: item.artistName,
        year: new Date(item.releaseDate).getFullYear(),
        genres: [item.primaryGenreName],
        imageUrl: item.artworkUrl100?.replace('100x100', '300x300'),
        source: 'itunes' as const
      }));
    } catch (error) {
      logger.warn('iTunes API search failed:', error);
      return [];
    }
  }

  private getCuratedRecommendations(query: string): Album[] {
    const lowerQuery = query.toLowerCase();
    
    // Curated albums database
    const curatedAlbums = [
      // Rock
      {
        id: 'curated-1',
        title: 'Abbey Road',
        artist: 'The Beatles',
        year: 1969,
        genres: ['Rock', 'Pop'],
        imageUrl: 'https://upload.wikimedia.org/wikipedia/en/4/42/Beatles_-_Abbey_Road.jpg',
        source: 'generated' as const
      },
      {
        id: 'curated-2',
        title: 'Dark Side of the Moon',
        artist: 'Pink Floyd',
        year: 1973,
        genres: ['Progressive Rock', 'Psychedelic'],
        imageUrl: 'https://upload.wikimedia.org/wikipedia/en/3/3b/Dark_Side_of_the_Moon.png',
        source: 'generated' as const
      },
      // Jazz
      {
        id: 'curated-3',
        title: 'Kind of Blue',
        artist: 'Miles Davis',
        year: 1959,
        genres: ['Jazz', 'Modal Jazz'],
        imageUrl: 'https://upload.wikimedia.org/wikipedia/en/9/9c/MilesDavisKindofBlue.jpg',
        source: 'generated' as const
      },
      // Pop
      {
        id: 'curated-4',
        title: 'Thriller',
        artist: 'Michael Jackson',
        year: 1982,
        genres: ['Pop', 'R&B'],
        imageUrl: 'https://upload.wikimedia.org/wikipedia/en/5/55/Michael_Jackson_-_Thriller.png',
        source: 'generated' as const
      },
      // Electronic
      {
        id: 'curated-5',
        title: 'Discovery',
        artist: 'Daft Punk',
        year: 2001,
        genres: ['Electronic', 'House'],
        imageUrl: 'https://upload.wikimedia.org/wikipedia/en/a/ae/Daft_Punk_-_Discovery.jpg',
        source: 'generated' as const
      },
      // Hip Hop
      {
        id: 'curated-6',
        title: 'Illmatic',
        artist: 'Nas',
        year: 1994,
        genres: ['Hip Hop', 'East Coast Hip Hop'],
        imageUrl: 'https://upload.wikimedia.org/wikipedia/en/2/27/IllmaticNas.jpg',
        source: 'generated' as const
      },
      // Latin
      {
        id: 'curated-7',
        title: 'Buena Vista Social Club',
        artist: 'Buena Vista Social Club',
        year: 1997,
        genres: ['Cuban', 'World Music'],
        imageUrl: 'https://upload.wikimedia.org/wikipedia/en/6/6e/Buena_Vista_Social_Club_album_cover.jpg',
        source: 'generated' as const
      },
      // Classical
      {
        id: 'curated-8',
        title: 'The Four Seasons',
        artist: 'Antonio Vivaldi',
        year: 1725,
        genres: ['Classical', 'Baroque'],
        imageUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
        source: 'generated' as const
      }
    ];

    // Filter based on query content
    if (lowerQuery.includes('rock')) {
      return curatedAlbums.filter(album => 
        album.genres.some(genre => genre.toLowerCase().includes('rock'))
      );
    }
    if (lowerQuery.includes('jazz')) {
      return curatedAlbums.filter(album => 
        album.genres.some(genre => genre.toLowerCase().includes('jazz'))
      );
    }
    if (lowerQuery.includes('pop')) {
      return curatedAlbums.filter(album => 
        album.genres.some(genre => genre.toLowerCase().includes('pop'))
      );
    }
    if (lowerQuery.includes('electronic') || lowerQuery.includes('edm')) {
      return curatedAlbums.filter(album => 
        album.genres.some(genre => genre.toLowerCase().includes('electronic'))
      );
    }
    if (lowerQuery.includes('hip hop') || lowerQuery.includes('rap')) {
      return curatedAlbums.filter(album => 
        album.genres.some(genre => genre.toLowerCase().includes('hip hop'))
      );
    }
    if (lowerQuery.includes('latin') || lowerQuery.includes('spanish')) {
      return curatedAlbums.filter(album => 
        album.genres.some(genre => genre.toLowerCase().includes('cuban') || genre.toLowerCase().includes('world'))
      );
    }
    if (lowerQuery.includes('classical')) {
      return curatedAlbums.filter(album => 
        album.genres.some(genre => genre.toLowerCase().includes('classical'))
      );
    }

    // Return a mix if no specific genre
    return curatedAlbums.slice(0, 4);
  }

  private async enhanceAlbumsWithAI(albums: Album[]): Promise<Album[]> {
    try {
      const enhancedAlbums = await Promise.all(
        albums.map(async (album) => {
          try {
            const prompt = `Write a brief, engaging description (max 50 words) for the album "${album.title}" by ${album.artist} (${album.year}). Focus on its musical style and why it's worth listening to:`;
            
            const response = await this.hf.textGeneration({
              model: 'microsoft/DialoGPT-medium',
              inputs: prompt,
              parameters: {
                max_new_tokens: 60,
                temperature: 0.6,
                return_full_text: false
              }
            });

            return {
              ...album,
              description: response.generated_text?.trim() || `A classic ${album.genres.join(', ')} album from ${album.year}.`
            };
          } catch (error) {
            logger.warn(`Failed to enhance album ${album.title}:`, error);
            return {
              ...album,
              description: `A ${album.genres.join(', ')} masterpiece from ${album.year} by ${album.artist}.`
            };
          }
        })
      );

      return enhancedAlbums;
    } catch (error) {
      logger.warn('AI album enhancement failed:', error);
      return albums.map(album => ({
        ...album,
        description: `A great ${album.genres.join(', ')} album from ${album.year}.`
      }));
    }
  }
}
