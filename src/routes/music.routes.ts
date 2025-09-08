import { Router, Request, Response } from 'express';
import { MusicService } from '../services/music.service';
import { logger } from '../utils/logger';

export const createMusicRoutes = (musicService: MusicService): Router => {
  const router = Router();

  /**
   * @swagger
   * /api/music/search:
   *   get:
   *     summary: Search for music albums
   *     tags: [Music]
   *     parameters:
   *       - in: query
   *         name: query
   *         required: true
   *         schema:
   *           type: string
   *         description: Search query for music
   *       - in: query
   *         name: genre
   *         schema:
   *           type: string
   *         description: Music genre filter
   *       - in: query
   *         name: artist
   *         schema:
   *           type: string
   *         description: Artist name filter
   *       - in: query
   *         name: year
   *         schema:
   *           type: integer
   *         description: Year filter
   *     responses:
   *       200:
   *         description: Search results
   *       400:
   *         description: Invalid query parameters
   *       500:
   *         description: Server error
   */
  router.get('/search', async (req: Request, res: Response) => {
    try {
      const { query, genre, artist, year } = req.query;

      if (!query) {
        return res.status(400).json({
          success: false,
          message: 'Query parameter is required'
        });
      }

      const musicQuery = {
        intent: 'search' as const,
        genre: genre as string,
        artist: artist as string,
        year: year ? parseInt(year as string) : undefined,
        query: query as string,
        confidence: 0.8
      };

      logger.info(`Processing music search: ${JSON.stringify(musicQuery)}`);

      const recommendations = await musicService.getRecommendations(musicQuery);

      res.json({
        success: recommendations.success,
        message: recommendations.message,
        albums: recommendations.albums || [],
        query: musicQuery
      });

    } catch (error: any) {
      logger.error('Error in music search:', error);
      res.status(500).json({
        success: false,
        message: 'Error searching for music'
      });
    }
  });

  /**
   * @swagger
   * /api/music/random:
   *   get:
   *     summary: Get random music recommendations
   *     tags: [Music]
   *     parameters:
   *       - in: query
   *         name: genre
   *         schema:
   *           type: string
   *         description: Optional genre filter
   *     responses:
   *       200:
   *         description: Random recommendations
   *       500:
   *         description: Server error
   */
  router.get('/random', async (req: Request, res: Response) => {
    try {
      const { genre } = req.query;

      const musicQuery = {
        intent: 'recommend' as const,
        genre: genre as string,
        query: `random ${genre || 'music'} recommendations`,
        confidence: 0.7
      };

      logger.info(`Getting random recommendations: ${JSON.stringify(musicQuery)}`);

      const recommendations = await musicService.getRecommendations(musicQuery);

      res.json({
        success: recommendations.success,
        message: recommendations.message,
        albums: recommendations.albums || [],
        query: musicQuery
      });

    } catch (error: any) {
      logger.error('Error getting random recommendations:', error);
      res.status(500).json({
        success: false,
        message: 'Error getting random recommendations'
      });
    }
  });

  /**
   * @swagger
   * /api/music/genres:
   *   get:
   *     summary: Get available music genres
   *     tags: [Music]
   *     responses:
   *       200:
   *         description: List of available genres
   */
  router.get('/genres', (req: Request, res: Response) => {
    const genres = [
      { id: 'rock', name: 'Rock', description: 'Rock, metal, punk, alternative' },
      { id: 'pop', name: 'Pop', description: 'Popular music, mainstream hits' },
      { id: 'jazz', name: 'Jazz', description: 'Jazz, bebop, swing, fusion' },
      { id: 'classical', name: 'Classical', description: 'Classical, symphony, baroque' },
      { id: 'electronic', name: 'Electronic', description: 'EDM, techno, house, ambient' },
      { id: 'hiphop', name: 'Hip Hop', description: 'Rap, hip hop, trap' },
      { id: 'country', name: 'Country', description: 'Country, folk, bluegrass' },
      { id: 'reggae', name: 'Reggae', description: 'Reggae, ska, dancehall' },
      { id: 'blues', name: 'Blues', description: 'Blues, R&B, soul' },
      { id: 'latin', name: 'Latin', description: 'Latin, salsa, reggaeton' },
      { id: 'funk', name: 'Funk', description: 'Funk, soul, disco' },
      { id: 'indie', name: 'Indie', description: 'Independent, underground' }
    ];

    res.json({
      success: true,
      genres
    });
  });

  return router;
};
