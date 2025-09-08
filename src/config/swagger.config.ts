import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Music Recommendation Chatbot API',
      version: '1.0.0',
      description: 'AI-powered music recommendation chatbot with Hugging Face integration and natural language processing',
      contact: {
        name: 'API Support',
        email: 'support@musicchatbot.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Development server',
      },
    ],
    tags: [
      {
        name: 'Music',
        description: 'Music recommendation and search endpoints',
      },
      {
        name: 'Chat',
        description: 'Natural language processing for music queries',
      },
    ],
  },
  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
