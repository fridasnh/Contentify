import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_ID = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY belum dikonfigurasi pada environment server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function cleanText(val: unknown, maxLen = 400): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function cleanStringArray(val: unknown, maxItems = 12, maxLen = 80): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function parseJsonSafe<T>(rawText: string | undefined, fallbackError: string): T {
  if (!rawText || !rawText.trim()) {
    throw new Error(fallbackError);
  }
  const trimmed = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  return JSON.parse(trimmed) as T;
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'contentify-api' });
});

app.post('/api/analyze-audience', async (req, res) => {
  try {
    const body = req.body ?? {};
    const ageRange = cleanText(body.ageRange, 80);
    const gender = cleanText(body.gender, 60);
    const location = cleanText(body.location, 120);
    const occupation = cleanText(body.occupation, 120);
    const interests = cleanStringArray(body.interests, 10, 60);
    const customInterest = cleanText(body.customInterest, 120);
    const habits = cleanText(body.habits, 300);
    const platforms = cleanStringArray(body.platforms, 8, 40);

    const allInterests = customInterest ? [...interests, customInterest] : interests;

    const filledFieldCount = [
      ageRange,
      location,
      occupation,
      allInterests.length > 0 ? 'yes' : '',
      habits,
      platforms.length > 0 ? 'yes' : '',
    ].filter(Boolean).length;

    if (filledFieldCount === 0) {
      res.status(400).json({
        error: 'Mohon isi minimal satu karakteristik audiens sebelum melakukan analisis.',
      });
      return;
    }

    const isSparseInput = filledFieldCount < 4;
    const ai = getGeminiClient();

    const prompt = `Kamu adalah ahli riset audiens & strategi media sosial untuk aplikasi CONTENTIFY di Indonesia.
Analisis target audiens berdasarkan input pengguna berikut (dalam Bahasa Indonesia yang profesional, terstruktur, dan aplikatif):
- Usia audiens: ${ageRange || '(Tidak diisi — buat estimasi wajar)'}
- Jenis kelamin: ${gender || '(Opsional / Semua gender)'}
- Lokasi audiens: ${location || '(Tidak diisi — asumsikan audiens Indonesia relevan)'}
- Pekerjaan / Status: ${occupation || '(Tidak diisi — buat estimasi)'}
- Minat & Ketertarikan: ${allInterests.length ? allInterests.join(', ') : '(Tidak diisi — buat estimasi)'}
- Kebiasaan menggunakan media sosial: ${habits || '(Tidak diisi — buat estimasi)'}
- Platform yang sering digunakan: ${platforms.length ? platforms.join(', ') : '(Tidak diisi — rekomendasikan platform paling cocok)'}

Status kelengkapan data: ${isSparseInput ? 'TERBATAS (hanya sebagian data yang diisi)' : 'LENGKAP'}.
Ketentuan penting:
1. Jika status data TERBATAS, atur "isEstimate" = true dan tuliskan "estimationNote" yang menjelaskan secara jelas bahwa hasil ini merupakan estimasi awal karena beberapa informasi audiens belum dilengkapi. Jika lengkap, "isEstimate" = false dan berikan catatan singkat bahwa analisis didasarkan pada profil audiens yang diberikan.
2. Pada "demographicSegments", buat 3 segmen demografis yang persentasenya berjumlah tepat 100.
3. Pada "interestScores", buat 4 sampai 5 topik minat dengan skor 55-98.
4. Pada "needsAndPainPoints", buat 3 kebutuhan & permasalahan nyata audiens beserta sudut pandang kontennya.
5. Pada "recommendedContentTypes", buat 4 jenis konten yang berpotensi tinggi menarik perhatian audiens ini.
6. Pada "recommendedPostingTimes", berikan jadwal publikasi terbaik sesuai platform yang relevan (jam WIB).`;

    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        systemInstruction:
          'Selalu balas dalam format JSON valid berbahasa Indonesia yang rapi, natural, dan spesifik untuk konteks kreator dan bisnis digital di Indonesia.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isEstimate: { type: Type.BOOLEAN },
            estimationNote: { type: Type.STRING },
            personaTitle: { type: Type.STRING },
            characteristicsSummary: { type: Type.STRING },
            keyTraits: { type: Type.ARRAY, items: { type: Type.STRING } },
            demographicSegments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  percentage: { type: Type.NUMBER },
                  description: { type: Type.STRING },
                },
                required: ['label', 'percentage', 'description'],
              },
            },
            interestScores: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  topic: { type: Type.STRING },
                  affinity: { type: Type.NUMBER },
                },
                required: ['topic', 'affinity'],
              },
            },
            behaviorSummary: { type: Type.STRING },
            needsAndPainPoints: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  need: { type: Type.STRING },
                  painPoint: { type: Type.STRING },
                  contentAngle: { type: Type.STRING },
                },
                required: ['need', 'painPoint', 'contentAngle'],
              },
            },
            recommendedContentTypes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  format: { type: Type.STRING },
                  fitReason: { type: Type.STRING },
                },
                required: ['type', 'format', 'fitReason'],
              },
            },
            recommendedPostingTimes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  platform: { type: Type.STRING },
                  bestDays: { type: Type.STRING },
                  bestHours: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
                required: ['platform', 'bestDays', 'bestHours', 'reason'],
              },
            },
          },
          required: [
            'isEstimate',
            'estimationNote',
            'personaTitle',
            'characteristicsSummary',
            'keyTraits',
            'demographicSegments',
            'interestScores',
            'behaviorSummary',
            'needsAndPainPoints',
            'recommendedContentTypes',
            'recommendedPostingTimes',
          ],
        },
      },
    });

    const parsed = parseJsonSafe<Record<string, unknown>>(
      response.text,
      'Model tidak mengembalikan hasil analisis audiens.'
    );
    res.json({ analysis: parsed });
  } catch (err) {
    console.error('Error in /api/analyze-audience:', err);
    const message =
      err instanceof Error ? err.message : 'Gagal menganalisis audiens. Silakan coba lagi.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/generate-strategy', async (req, res) => {
  try {
    const body = req.body ?? {};
    const brandName = cleanText(body.brandName, 120);
    const category = cleanText(body.category, 100);
    const goal = cleanText(body.goal, 100);
    const targetAudience = cleanText(body.targetAudience, 300);
    const platforms = cleanStringArray(body.platforms, 6, 40);
    const communicationStyle = cleanText(body.communicationStyle, 80);
    const planningPeriod = cleanText(body.planningPeriod, 80);
    const focusTopic = cleanText(body.focusTopic, 160);
    const audienceContext = cleanText(body.audienceContext, 600);

    if (!brandName || !category || !goal || !targetAudience || platforms.length === 0) {
      res.status(400).json({
        error:
          'Lengkapi Nama Brand/Akun, Kategori, Tujuan, Target Audiens, dan minimal 1 Platform.',
      });
      return;
    }

    const ai = getGeminiClient();

    const prompt = `Buat strategi konten media sosial yang sangat terpersonalisasi dan langsung bisa dieksekusi untuk akun/brand berikut:
- Nama Brand / Akun: ${brandName}
- Bidang / Kategori Konten: ${category}
- Tujuan Pembuatan Konten: ${goal}
- Target Audiens: ${targetAudience}
- Platform Media Sosial yang Digunakan: ${platforms.join(', ')}
- Gaya Komunikasi Konten: ${communicationStyle || 'Informatif & Edukatif'}
- Periode Perencanaan Konten: ${planningPeriod || '1 Minggu (7 Hari)'}
${focusTopic ? `- Topik Fokus Tambahan: ${focusTopic}` : ''}
${audienceContext ? `- Konteks Hasil Analisis Audiens Sebelumnya: ${audienceContext}` : ''}

Aturan WAJIB agar strategi benar-benar personal & akurat:
1. Semua ide, format, kalender, caption, dan CTA harus mencerminkan brand "${brandName}", kategori "${category}", tujuan "${goal}", dan gaya "${communicationStyle}". Jangan gunakan saran generik!
2. "contentIdeas": Berikan 5 ide konten spesifik dengan hook pembuka yang kuat, deskripsi eksekusi, alasan relevansi dengan audiens, platform utama, dan CTA masing-masing.
3. "formatRecommendations": Berikan rekomendasi format spesifik HANYA untuk platform yang dipilih (${platforms.join(', ')}), misalnya Instagram (Reels, Carousel, Story), TikTok (Video pendek, storytelling, edukasi), YouTube (Shorts atau video panjang), dll.
4. "communicationStrategy": Jelaskan tone of voice, pesan utama (core message), pendekatan komunikasi, serta 4 kalimat hook pembuka yang efektif.
5. "contentCalendar": Buat jadwal konten terstruktur sebanyak 7 entri yang tersebar secara realistis sepanjang periode "${planningPeriod || '1 Minggu'}", mencantumkan hari & tanggal publikasi yang masuk akal (mulai dari besok), tema konten, jenis/format konten, platform (dari pilihan pengguna), tujuan konten, dan ide hook singkat.
6. "captionRecommendations": Buat 3 contoh caption siap posting yang sesuai karakteristik audiens & gaya komunikasi, lengkap dengan hashtag relevan dan CTA.
7. "ctaRecommendations": Berikan 5 CTA spesifik yang dipasangkan ke tiap ide konten beserta tips penempatannya.`;

    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        systemInstruction:
          'Kamu adalah senior social media strategist di CONTENTIFY. Balas strictly dengan JSON terstruktur berbahasa Indonesia yang natural, kreatif, dan siap pakai.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            contentIdeas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  hook: { type: Type.STRING },
                  description: { type: Type.STRING },
                  relevanceReason: { type: Type.STRING },
                  recommendedPlatform: { type: Type.STRING },
                  cta: { type: Type.STRING },
                },
                required: [
                  'title',
                  'hook',
                  'description',
                  'relevanceReason',
                  'recommendedPlatform',
                  'cta',
                ],
              },
            },
            formatRecommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  platform: { type: Type.STRING },
                  formats: { type: Type.ARRAY, items: { type: Type.STRING } },
                  frequencyPerWeek: { type: Type.STRING },
                  executionTip: { type: Type.STRING },
                },
                required: ['platform', 'formats', 'frequencyPerWeek', 'executionTip'],
              },
            },
            communicationStrategy: {
              type: Type.OBJECT,
              properties: {
                toneOfVoice: { type: Type.STRING },
                coreMessage: { type: Type.STRING },
                communicationApproach: { type: Type.STRING },
                attentionHooks: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'toneOfVoice',
                'coreMessage',
                'communicationApproach',
                'attentionHooks',
              ],
            },
            contentCalendar: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayLabel: { type: Type.STRING },
                  dateLabel: { type: Type.STRING },
                  theme: { type: Type.STRING },
                  contentType: { type: Type.STRING },
                  platform: { type: Type.STRING },
                  goal: { type: Type.STRING },
                  hookIdea: { type: Type.STRING },
                },
                required: [
                  'dayLabel',
                  'dateLabel',
                  'theme',
                  'contentType',
                  'platform',
                  'goal',
                  'hookIdea',
                ],
              },
            },
            captionRecommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  topicTitle: { type: Type.STRING },
                  platform: { type: Type.STRING },
                  captionText: { type: Type.STRING },
                  hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  cta: { type: Type.STRING },
                },
                required: ['topicTitle', 'platform', 'captionText', 'hashtags', 'cta'],
              },
            },
            ctaRecommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ideaTitle: { type: Type.STRING },
                  ctaText: { type: Type.STRING },
                  placementTip: { type: Type.STRING },
                },
                required: ['ideaTitle', 'ctaText', 'placementTip'],
              },
            },
          },
          required: [
            'summary',
            'contentIdeas',
            'formatRecommendations',
            'communicationStrategy',
            'contentCalendar',
            'captionRecommendations',
            'ctaRecommendations',
          ],
        },
      },
    });

    const parsed = parseJsonSafe<Record<string, unknown>>(
      response.text,
      'Model tidak mengembalikan hasil strategi konten.'
    );
    res.json({ strategy: parsed });
  } catch (err) {
    console.error('Error in /api/generate-strategy:', err);
    const message =
      err instanceof Error ? err.message : 'Gagal membuat strategi konten. Silakan coba lagi.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/recommend-content', async (req, res) => {
  try {
    const body = req.body ?? {};
    const audienceSummary = cleanText(body.audienceSummary, 500);
    const interests = cleanStringArray(body.interests, 8, 60);
    const platforms = cleanStringArray(body.platforms, 6, 40);
    const categoryFocus = cleanText(body.categoryFocus, 100);

    const ai = getGeminiClient();

    const prompt = `Hasilkan 6 rekomendasi ide konten yang segar, relevan, dan menarik berdasarkan profil audiens berikut:
- Ringkasan Audiens: ${audienceSummary || 'Pelajar/Mahasiswa & Pekerja Muda usia 18-28 tahun di Indonesia'}
- Minat Utama: ${interests.length ? interests.join(', ') : 'Edukasi, Lifestyle, Produktivitas, Fashion, UMKM'}
- Platform Utama: ${platforms.length ? platforms.join(', ') : 'Instagram, TikTok, YouTube'}
${categoryFocus ? `- Fokus Niche Tambahan: ${categoryFocus}` : ''}

Untuk setiap rekomendasi sertakan: topik utama, judul ide konten, format konten yang disarankan, platform terbaik, alasan mendalam mengapa cocok untuk target audiens tersebut, contoh hook pembuka, dan label relevansi tren.`;

    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        systemInstruction:
          'Berikan output JSON valid berbahasa Indonesia berisi daftar rekomendasi konten yang kreatif dan terarah.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  topic: { type: Type.STRING },
                  ideaTitle: { type: Type.STRING },
                  format: { type: Type.STRING },
                  platform: { type: Type.STRING },
                  whyItFits: { type: Type.STRING },
                  hookExample: { type: Type.STRING },
                  trendRelevance: { type: Type.STRING },
                },
                required: [
                  'topic',
                  'ideaTitle',
                  'format',
                  'platform',
                  'whyItFits',
                  'hookExample',
                  'trendRelevance',
                ],
              },
            },
          },
          required: ['recommendations'],
        },
      },
    });

    const parsed = parseJsonSafe<{ recommendations: unknown[] }>(
      response.text,
      'Model tidak mengembalikan rekomendasi konten.'
    );
    res.json({ recommendations: parsed.recommendations ?? [] });
  } catch (err) {
    console.error('Error in /api/recommend-content:', err);
    const message =
      err instanceof Error ? err.message : 'Gagal memuat rekomendasi konten.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/evaluate-strategy', async (req, res) => {
  try {
    const body = req.body ?? {};
    const projectName = cleanText(body.projectName, 140);
    const category = cleanText(body.category, 100);
    const publishedCount = Number(body.publishedCount) || 0;
    const totalEngagement = Number(body.totalEngagement) || 0;
    const reach = Number(body.reach) || 0;
    const impression = Number(body.impression) || 0;
    const growthPercentage = Number(body.growthPercentage) || 0;
    const formatBreakdown = Array.isArray(body.formatBreakdown) ? body.formatBreakdown : [];

    const ai = getGeminiClient();

    const prompt = `Lakukan evaluasi strategi konten berdasarkan data performa simulasi/manual berikut:
- Nama Proyek Strategi: ${projectName || 'Strategi Konten Utama'}
- Kategori: ${category || 'Media Sosial'}
- Jumlah Konten Dipublikasikan: ${publishedCount}
- Total Engagement: ${totalEngagement}
- Total Reach: ${reach}
- Total Impression: ${impression}
- Pertumbuhan Performa: ${growthPercentage}%
- Ringkasan Format: ${JSON.stringify(formatBreakdown).slice(0, 500)}

Berikan evaluasi strategis dalam Bahasa Indonesia yang jujur, berbasis angka di atas, dan aplikatif:
1. bestPerformingContent (deskripsi singkat konten dengan performa terbaik)
2. mostPopularFormat (jenis konten yang paling diminati audiens)
3. strengths (3 poin kekuatan strategi saat ini)
4. improvementRecommendations (3 rekomendasi perbaikan konkret)
5. nextContentSuggestions (3 saran pengembangan konten berikutnya)`;

    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
      config: {
        systemInstruction:
          'Kamu adalah analis performa media sosial CONTENTIFY. Balas dengan JSON valid berbahasa Indonesia.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bestPerformingContent: { type: Type.STRING },
            mostPopularFormat: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvementRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            nextContentSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'bestPerformingContent',
            'mostPopularFormat',
            'strengths',
            'improvementRecommendations',
            'nextContentSuggestions',
          ],
        },
      },
    });

    const parsed = parseJsonSafe<Record<string, unknown>>(
      response.text,
      'Model tidak mengembalikan evaluasi strategi.'
    );
    res.json({ evaluation: parsed });
  } catch (err) {
    console.error('Error in /api/evaluate-strategy:', err);
    const message =
      err instanceof Error ? err.message : 'Gagal mengevaluasi strategi konten.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CONTENTIFY server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
