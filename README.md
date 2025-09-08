# 🎵 Music Recommendation Chatbot

Un chatbot inteligente powered by **Hugging Face AI** que te recomienda música basándose en género, artista, año, país y estado de ánimo usando procesamiento de lenguaje natural.

## ✨ Características

- 🤖 **IA Conversacional**: Procesamiento de lenguaje natural con Hugging Face
- 🎶 **Recomendaciones Inteligentes**: Basadas en género, artista, época y mood
- 🌐 **APIs Musicales**: Integración con iTunes API y base de datos curada
- 🎨 **Interfaz Moderna**: UI limpia y responsiva con tema claro
- 📱 **Responsive**: Funciona perfectamente en desktop y móvil
- 🖼️ **Imágenes de Álbumes**: Muestra carátulas reales de los álbumes
- 📚 **API Documentada**: Swagger UI para desarrolladores

## 🚀 Instalación Rápida

### 1. **Instalar dependencias**
```bash
npm install
```

### 2. **Configurar variables de entorno**
Crea un archivo `.env` en la raíz:

```bash
# Hugging Face API Token (opcional para algunos modelos)
HUGGINGFACE_API_TOKEN=your_hf_token_here

# Last.fm API Key (opcional, para más datos musicales)
LASTFM_API_KEY=your_lastfm_api_key_here

# Configuración del servidor
PORT=3000
NODE_ENV=development
```

### 3. **Ejecutar el servidor**
```bash
# Modo desarrollo
npm run dev

# Producción
npm run build
npm start
```

### 4. **Acceder a la aplicación**
- 🎵 **Chat Musical**: [http://localhost:3000](http://localhost:3000)
- 📚 **API Docs**: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- 🔍 **Health Check**: [http://localhost:3000/health](http://localhost:3000/health)

## 🎯 Ejemplos de Uso

En la interfaz de chat puedes usar comandos como:

```
🎸 "Recomiéndame música rock de los 80s"
🎷 "Busca álbumes de jazz brasileño"
💃 "Música pop alegre para bailar"
🎤 "Álbumes de The Beatles"
🎧 "Música electrónica de los 2000s"
🎵 "Hip hop americano de los 90s"
💕 "Música latina romántica"
📚 "Música clásica para estudiar"
```

## 🤖 Integración con Hugging Face

### Modelos utilizados:
- **`microsoft/DialoGPT-medium`**: Para conversación y generación de descripciones
- **APIs de Hugging Face Inference**: Para procesamiento de texto avanzado

### APIs Musicales:
- **iTunes API**: Para búsqueda de álbumes e imágenes
- **Base de datos curada**: Álbumes clásicos con metadatos completos

## 🛠️ Tecnologías

- **Backend**: TypeScript + Express + Node.js
- **Frontend**: HTML5 + CSS3 + JavaScript Vanilla
- **AI/ML**: Hugging Face Transformers + Inference API
- **APIs**: iTunes Search API + REST endpoints
- **Documentación**: Swagger UI
- **Logging**: Winston
- **Validación**: Joi + Zod

## 📁 Estructura del Proyecto

```
music-recommendation-chatbot/
├── src/
│   ├── config/           # Configuraciones (Swagger)
│   ├── middleware/       # Middlewares de Express
│   ├── routes/           # Rutas de API (chat, music)
│   ├── services/         # Lógica de negocio
│   │   ├── music.service.ts    # Recomendaciones musicales
│   │   └── nlp.service.ts      # Procesamiento de lenguaje
│   ├── types/            # Tipos de TypeScript
│   └── utils/            # Utilidades (logger, validators)
├── public/               # Frontend (HTML, CSS, JS)
├── package.json          # Dependencias
├── tsconfig.json         # Configuración TypeScript
└── .env                  # Variables de entorno
```

## 🔧 Configuración Avanzada

### Obtener API Keys (opcional):

1. **Hugging Face Token**:
   - Registrarse en [https://huggingface.co/](https://huggingface.co/)
   - Ir a Settings > Access Tokens
   - Crear nuevo token
   - Agregarlo al archivo `.env`

2. **Last.fm API Key**:
   - Registrarse en [https://www.last.fm/api](https://www.last.fm/api)
   - Crear aplicación
   - Usar API Key en `.env`

### Personalización:

- **Géneros**: Editar `src/services/nlp.service.ts` para agregar nuevos géneros
- **Álbumes curados**: Modificar `getCuratedRecommendations()` en `music.service.ts`
- **UI**: Personalizar estilos en `public/index.html`

## 🚀 Scripts Disponibles

```bash
npm run dev      # Servidor de desarrollo con hot reload
npm run build    # Compilar TypeScript a JavaScript
npm start        # Ejecutar en modo producción
npm test         # Ejecutar tests (Jest)
```

## 📖 Endpoints de API

### Chat
- `POST /api/chat/message` - Procesar consulta musical
- `GET /api/chat/suggestions` - Obtener sugerencias de comandos

### Music
- `GET /api/music/search` - Buscar música por parámetros
- `GET /api/music/random` - Recomendaciones aleatorias
- `GET /api/music/genres` - Listar géneros disponibles

## 🎨 Interfaz de Usuario

- **Tema claro y moderno**
- **Cards de álbumes con imágenes**
- **Ejemplos interactivos en sidebar**
- **Indicadores de estado en tiempo real**
- **Responsive design para móviles**

## 🛡️ Consideraciones de Seguridad

- Las API keys son opcionales para funcionalidad básica
- El proyecto incluye álbumes curados como fallback
- Rate limiting recomendado para producción
- Validación de entrada en todos los endpoints

## 🎵 ¡Disfruta descubriendo nueva música!

Este chatbot está diseñado para ayudarte a explorar y descubrir música nueva de manera natural e intuitiva. ¡Solo pregúntale qué quieres escuchar!

---

**Powered by Hugging Face 🤗 | Built with ❤️ for music lovers**
