import { Router, Request, Response } from 'express';
import { MusicService } from '../services/music.service';
import { NLPService } from '../services/nlp.service';
import { logger } from '../utils/logger';

export const createChatRoutes = (musicService: MusicService): Router => {
  const router = Router();
  const nlpService = new NLPService();

  /**
   * @swagger
   * /api/chat/message:
   *   post:
   *     summary: Process natural language music query
   *     tags: [Chat]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - message
   *             properties:
   *               message:
   *                 type: string
   *                 description: Natural language music query
   *                 example: "Recomiéndame música rock de los 80s"
   *     responses:
   *       200:
   *         description: Music recommendations processed successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 intent:
   *                   type: string
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   properties:
   *                     albums:
   *                       type: array
   *                       items:
   *                         type: object
   *                         properties:
   *                           id:
   *                             type: string
   *                           title:
   *                             type: string
   *                           artist:
   *                             type: string
   *                           year:
   *                             type: number
   *                           genres:
   *                             type: array
   *                             items:
   *                               type: string
   *                           description:
   *                             type: string
   *                           imageUrl:
   *                             type: string
   *       400:
   *         description: Invalid message
   *       500:
   *         description: Server error
   */
  router.post('/message', async (req: Request, res: Response) => {
    try {
      const { message } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Se requiere un mensaje válido'
        });
      }

      logger.info(`Processing chat message: ${message}`);

      const parsedQuery = nlpService.parseNaturalLanguage(message);

      if (parsedQuery.intent === 'unknown' || parsedQuery.confidence < 0.4) {
        return res.json({
          success: false,
          intent: 'help',
          message: nlpService.generateHelpResponse(message),
          data: { query: parsedQuery }
        });
      }

      const recommendations = await musicService.getRecommendations(parsedQuery);

      res.json({
        success: recommendations.success,
        intent: parsedQuery.intent,
        message: recommendations.message,
        data: {
          albums: recommendations.albums || [],
          query: parsedQuery
        }
      });

    } catch (error: any) {
      logger.error('Error processing chat message:', error);
      res.status(500).json({
        success: false,
        message: 'Error al procesar el mensaje. Inténtalo de nuevo.'
      });
    }
  });

  /**
   * @swagger
   * /api/chat/suggestions:
   *   get:
   *     summary: Get music query suggestions
   *     tags: [Chat]
   *     responses:
   *       200:
   *         description: List of music query suggestions
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 suggestions:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       command:
   *                         type: string
   *                       description:
   *                         type: string
   *                       category:
   *                         type: string
   */
  router.get('/suggestions', (req: Request, res: Response) => {
    const suggestions = [
      {
        command: 'Recomiéndame música rock de los 80s',
        description: 'Obtén recomendaciones de rock clásico',
        category: 'rock'
      },
      {
        command: 'Busca álbumes de jazz relajante',
        description: 'Encuentra jazz suave y tranquilo',
        category: 'jazz'
      },
      {
        command: 'Música pop alegre para bailar',
        description: 'Pop energético y bailable',
        category: 'pop'
      },
      {
        command: 'Álbumes de The Beatles',
        description: 'Discografía de artistas específicos',
        category: 'artist'
      },
      {
        command: 'Música electrónica de los 2000s',
        description: 'Electronic dance music moderna',
        category: 'electronic'
      },
      {
        command: 'Hip hop americano de los 90s',
        description: 'Rap clásico de la costa este y oeste',
        category: 'hiphop'
      },
      {
        command: 'Música latina romántica',
        description: 'Baladas y música romántica latina',
        category: 'latin'
      },
      {
        command: 'Música clásica para estudiar',
        description: 'Música clásica relajante y concentrativa',
        category: 'classical'
      }
    ];

    res.json({ suggestions });
  });

  return router;
};
