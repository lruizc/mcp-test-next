import { MusicQuery } from '../types';
import { logger } from '../utils/logger';

export class NLPService {
  private genrePatterns = {
    rock: /\b(rock|metal|punk|grunge|alternative)\b/i,
    pop: /\b(pop|mainstream|chart|hit)\b/i,
    jazz: /\b(jazz|bebop|swing|fusion)\b/i,
    classical: /\b(classical|symphony|orchestra|baroque|romantic)\b/i,
    electronic: /\b(electronic|edm|techno|house|dubstep|ambient)\b/i,
    hiphop: /\b(hip hop|rap|hip-hop|hiphop|trap)\b/i,
    country: /\b(country|folk|bluegrass|americana)\b/i,
    reggae: /\b(reggae|ska|dancehall)\b/i,
    blues: /\b(blues|rhythm and blues|r&b)\b/i,
    latin: /\b(latin|salsa|cumbia|reggaeton|bachata|merengue)\b/i,
    funk: /\b(funk|soul|disco|motown)\b/i,
    indie: /\b(indie|independent|underground)\b/i
  };

  private countryPatterns = {
    usa: /\b(usa|american|america|united states|estados unidos)\b/i,
    uk: /\b(uk|british|england|reino unido|britain)\b/i,
    canada: /\b(canada|canadian|canadiense)\b/i,
    france: /\b(france|french|francés|francia)\b/i,
    germany: /\b(germany|german|alemán|alemania)\b/i,
    italy: /\b(italy|italian|italiano|italia)\b/i,
    spain: /\b(spain|spanish|español|españa)\b/i,
    brazil: /\b(brazil|brazilian|brasileiro|brasil)\b/i,
    argentina: /\b(argentina|argentino|argentinian)\b/i,
    mexico: /\b(mexico|mexican|mexicano|méxico)\b/i,
    japan: /\b(japan|japanese|japonés|japón)\b/i,
    korea: /\b(korea|korean|coreano|corea)\b/i
  };

  private moodPatterns = {
    happy: /\b(happy|alegre|feliz|upbeat|energetic|positive)\b/i,
    sad: /\b(sad|triste|melancholy|depressing|emotional)\b/i,
    relaxing: /\b(relaxing|calm|peaceful|chill|tranquil)\b/i,
    energetic: /\b(energetic|upbeat|party|dance|active)\b/i,
    romantic: /\b(romantic|love|romántico|amor)\b/i,
    angry: /\b(angry|aggressive|intense|furious)\b/i
  };

  private actionPatterns = {
    recommend: /\b(recommend|recomienda|suggest|sugiere|want|quiero|need|necesito)\b/i,
    search: /\b(search|busca|find|encuentra|look for)\b/i,
    list: /\b(show|list|display|muestra|lista)\b/i
  };

  parseNaturalLanguage(input: string): MusicQuery {
    const lowerInput = input.toLowerCase();
    logger.info(`Parsing music query: ${input}`);

    const intent = this.detectIntent(lowerInput);
    
    if (intent === 'unknown') {
      return {
        intent: 'unknown',
        query: input,
        confidence: 0.1
      };
    }

    const genre = this.detectGenre(lowerInput);
    const artist = this.extractArtist(lowerInput);
    const year = this.extractYear(lowerInput);
    const country = this.detectCountry(lowerInput);
    const mood = this.detectMood(lowerInput);

    let confidence = 0.8;
    if (genre) confidence += 0.1;
    if (artist) confidence += 0.1;
    if (year) confidence += 0.05;
    if (country) confidence += 0.05;
    if (mood) confidence += 0.05;

    return {
      intent,
      genre,
      artist,
      year,
      country,
      mood,
      query: input,
      confidence: Math.min(confidence, 1.0)
    };
  }

  private detectIntent(input: string): MusicQuery['intent'] {
    if (this.actionPatterns.recommend.test(input)) return 'recommend';
    if (this.actionPatterns.search.test(input)) return 'search';
    if (this.actionPatterns.list.test(input)) return 'list';
    
    // Default to recommend for most music queries
    if (Object.values(this.genrePatterns).some(pattern => pattern.test(input))) {
      return 'recommend';
    }
    
    return 'unknown';
  }

  private detectGenre(input: string): string | undefined {
    for (const [genre, pattern] of Object.entries(this.genrePatterns)) {
      if (pattern.test(input)) {
        return genre;
      }
    }
    return undefined;
  }

  private detectCountry(input: string): string | undefined {
    for (const [country, pattern] of Object.entries(this.countryPatterns)) {
      if (pattern.test(input)) {
        return country;
      }
    }
    return undefined;
  }

  private detectMood(input: string): string | undefined {
    for (const [mood, pattern] of Object.entries(this.moodPatterns)) {
      if (pattern.test(input)) {
        return mood;
      }
    }
    return undefined;
  }

  private extractArtist(input: string): string | undefined {
    const patterns = [
      /by\s+([a-zA-Z\s]+?)(?:\s|$|,|\.|!|\?)/i,
      /from\s+([a-zA-Z\s]+?)(?:\s|$|,|\.|!|\?)/i,
      /artist\s+([a-zA-Z\s]+?)(?:\s|$|,|\.|!|\?)/i,
      /de\s+([a-zA-Z\s]+?)(?:\s|$|,|\.|!|\?)/i,
      /"([a-zA-Z\s]+?)"/i,
      /'([a-zA-Z\s]+?)'/i
    ];

    for (const pattern of patterns) {
      const match = input.match(pattern);
      if (match && match[1] && match[1].trim().length > 2) {
        return match[1].trim();
      }
    }
    return undefined;
  }

  private extractYear(input: string): number | undefined {
    const yearPattern = /\b(19\d{2}|20\d{2})\b/;
    const match = input.match(yearPattern);
    if (match) {
      return parseInt(match[1]);
    }

    // Década patterns
    const decadePatterns = [
      { pattern: /\b(60s|sixties|60's)\b/i, year: 1965 },
      { pattern: /\b(70s|seventies|70's)\b/i, year: 1975 },
      { pattern: /\b(80s|eighties|80's)\b/i, year: 1985 },
      { pattern: /\b(90s|nineties|90's)\b/i, year: 1995 },
      { pattern: /\b(2000s|2000's)\b/i, year: 2005 },
      { pattern: /\b(2010s|2010's)\b/i, year: 2015 }
    ];

    for (const { pattern, year } of decadePatterns) {
      if (pattern.test(input)) {
        return year;
      }
    }

    return undefined;
  }

  generateHelpResponse(input: string): string {
    const suggestions = [
      '🎵 "Recomiéndame música rock de los 80s"',
      '🎶 "Busca álbumes de jazz brasileño"',
      '🎤 "Música pop alegre para bailar"',
      '🎸 "Álbumes de The Beatles"',
      '🎹 "Música clásica relajante"',
      '🥁 "Hip hop americano de los 90s"'
    ];

    // Detectar si mencionó algún género para dar sugerencias específicas
    const detectedGenre = this.detectGenre(input);
    if (detectedGenre) {
      return `Te puedo ayudar con ${detectedGenre}! Prueba con algo como:\n\n• "Recomiéndame ${detectedGenre} de los 90s"\n• "Busca álbumes de ${detectedGenre} relajante"\n• "Música ${detectedGenre} energética"`;
    }

    return `¡Puedo recomendarte música! Prueba con comandos como:\n\n${suggestions.join('\n')}`;
  }
}
