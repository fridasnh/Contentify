import type {
  AppNotification,
  AudienceAnalysisResult,
  ContentRecommendationItem,
  PerformanceMetrics,
  StrategyEvaluationResult,
  StrategyResult,
  UserProfile,
} from '../types';

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Creators',
  email: 'creators@contentify.id',
  role: 'Content Creator & UMKM',
  niche: 'Fashion, Edukasi & Gaya Hidup',
  avatarId: 'creator-1',
  settings: {
    scheduleReminders: true,
    autoEstimateMode: true,
    compactCards: false,
  },
};

export const DEFAULT_AUDIENCE_SUMMARY = [
  { label: 'Pelajar/Mahasiswa', percentage: 68, color: '#28357A' },
  { label: 'Pekerja', percentage: 20, color: '#5A78C9' },
  { label: 'Lainnya', percentage: 12, color: '#B7BFE8' },
];

export const DEFAULT_INSIGHT_TREND = [
  { label: 'Sen', value: 32 },
  { label: 'Sel', value: 44 },
  { label: 'Rab', value: 41 },
  { label: 'Kam', value: 58 },
  { label: 'Jum', value: 55 },
  { label: 'Sab', value: 74 },
  { label: 'Min', value: 89 },
];

export const SAMPLE_STRATEGY: StrategyResult = {
  id: 'sample-fashion-brand-2026',
  createdAt: '25 Nov 2026',
  input: {
    brandName: 'NusaWear Studio',
    category: 'Fashion & Lifestyle',
    goal: 'Brand Awareness & Engagement',
    targetAudience: 'Pelajar/Mahasiswa & Pekerja Muda usia 18–25 tahun di kota besar Indonesia',
    platforms: ['Instagram', 'TikTok'],
    communicationStyle: 'Storytelling & Edukatif',
    planningPeriod: '1 Minggu (7 Hari)',
    focusTopic: 'Strategi Konten Fashion Brand',
  },
  summary:
    'Strategi konten berfokus pada gaya padu-padan outfit harian yang terjangkau bagi mahasiswa dan pekerja muda dengan pendekatan visual singkat dan storytelling di balik kualitas bahan lokal.',
  contentIdeas: [
    {
      title: '1 Kemeja Linen untuk 3 Suasana (Kampus, Magang, Nongkrong)',
      hook: 'Cuma punya 1 kemeja tapi jadwal padet seharian? Ini cara stylingnya!',
      description:
        'Video transisi cepat 20 detik memperlihatkan 3 gaya berbeda dari satu produk unggulan agar audiens melihat nilai guna maksimal.',
      relevanceReason: 'Audiens pelajar/mahasiswa memprioritaskan outfit serbaguna dan hemat budget.',
      recommendedPlatform: 'Instagram',
      cta: 'Simpan video ini buat referensi OOTD minggu depan!',
    },
    {
      title: 'Cara Memilih Bahan Kaos yang Tidak Gerah di Cuaca Tropis',
      hook: 'Sering salah beli baju online karena bahannya panas? Cek 3 ciri ini.',
      description:
        'Konten edukasi tekstil singkat dengan close-up serat kain cotton combed vs linen blend.',
      relevanceReason: 'Membangun kredibilitas brand lokal sekaligus mengurangi keraguan membeli online.',
      recommendedPlatform: 'TikTok',
      cta: 'Komen bahan favoritmu di bawah, nanti kami buatkan racunnya!',
    },
    {
      title: 'Di Balik Layar Penjahit Lokal Kami di Bandung',
      hook: 'Kenapa baju lokal berkualitas butuh proses 14 hari sebelum sampai ke tanganmu?',
      description:
        'Storytelling hangat tentang proses pemotongan pola, quality control, dan pengemasan ramah lingkungan.',
      relevanceReason: 'Gen Z dan milenial muda lebih terhubung dengan brand yang punya cerita otentik.',
      recommendedPlatform: 'TikTok',
      cta: 'Bagikan ke temanmu yang selalu dukung produk lokal!',
    },
    {
      title: 'Mix & Match Warna Pastel & Navy yang Selalu Terlihat Rapi',
      hook: 'Bingung pilih warna baju biar kelihatan clean tanpa ribet?',
      description:
        'Carousel 6 slide berisi panduan palet warna pakaian yang mudah dipadukan untuk kuliah maupun kerja.',
      relevanceReason: 'Format carousel edukatif memiliki tingkat save tertinggi di Instagram.',
      recommendedPlatform: 'Instagram',
      cta: 'Slide ke-6 paling sering dipakai—klik link di bio untuk lihat koleksinya.',
    },
  ],
  formatRecommendations: [
    {
      platform: 'Instagram',
      formats: ['Reels (15–30 detik)', 'Carousel Edukasi (5–7 slide)', 'Story Polling Harian'],
      frequencyPerWeek: '4–5 kali per minggu',
      executionTip:
        'Gunakan hook teks besar pada 2 detik pertama Reels dan akhiri Carousel dengan ajakan Save.',
    },
    {
      platform: 'TikTok',
      formats: ['Video Pendek Transisi Outfit', 'Storytelling Behind-the-Scenes', 'Mini Edukasi Produk'],
      frequencyPerWeek: '5–6 kali per minggu',
      executionTip:
        'Pakai audio yang sedang naik daun dengan volume rendah di bawah voiceover yang jelas.',
    },
  ],
  communicationStrategy: {
    toneOfVoice: 'Ramah, inspiratif, dekat seperti teman sebaya, namun tetap informatif.',
    coreMessage: 'Tampil rapi dan percaya diri setiap hari dengan produk lokal berkualitas yang nyaman.',
    communicationApproach:
      'Gunakan pendekatan visual problem-solution di awal video, lalu sisipkan cerita ringan tentang keseharian mahasiswa dan pekerja muda.',
    attentionHooks: [
      'Jangan beli kemeja baru sebelum tahu trik styling ini...',
      '3 kesalahan pilih ukuran baju saat belanja online!',
      'Budget terbatas tapi pengen outfit terlihat mahal? Ini solusinya.',
      'Rating jujur ketahanan bahan setelah 20 kali cuci!',
    ],
  },
  contentCalendar: [
    {
      dayLabel: 'Senin',
      dateLabel: '30 Nov 2026',
      theme: '1 Kemeja untuk 3 Suasana',
      contentType: 'Reels',
      platform: 'Instagram',
      goal: 'Brand Awareness',
      hookIdea: 'Cuma punya 1 kemeja tapi jadwal padat seharian?',
    },
    {
      dayLabel: 'Selasa',
      dateLabel: '1 Des 2026',
      theme: 'Tips Memilih Bahan Anti Gerah',
      contentType: 'Video Pendek Edukasi',
      platform: 'TikTok',
      goal: 'Edukasi',
      hookIdea: 'Sering kecewa beli baju online karena panas?',
    },
    {
      dayLabel: 'Rabu',
      dateLabel: '2 Des 2026',
      theme: 'Panduan Kombinasi Warna Clean Look',
      contentType: 'Carousel',
      platform: 'Instagram',
      goal: 'Engagement (Save)',
      hookIdea: 'Kombinasi warna anti gagal untuk kuliah dan kerja',
    },
    {
      dayLabel: 'Kamis',
      dateLabel: '3 Des 2026',
      theme: 'Polling Outfit Favorit Minggu Ini',
      contentType: 'Story Interaktif',
      platform: 'Instagram',
      goal: 'Engagement',
      hookIdea: 'Tim Soft Pink atau Tim Navy untuk acara kampus?',
    },
    {
      dayLabel: 'Jumat',
      dateLabel: '4 Des 2026',
      theme: 'Cerita di Balik Produksi Lokal',
      contentType: 'Storytelling Video',
      platform: 'TikTok',
      goal: 'Trust & Awareness',
      hookIdea: 'Kenalan sama proses QC ketat sebelum paket dikirim',
    },
    {
      dayLabel: 'Sabtu',
      dateLabel: '5 Des 2026',
      theme: 'Weekend OOTD Challenge',
      contentType: 'Reels',
      platform: 'Instagram',
      goal: 'Promosi',
      hookIdea: 'Outfit akhir pekan di bawah 200 ribu yang tetap classy',
    },
    {
      dayLabel: 'Minggu',
      dateLabel: '6 Des 2026',
      theme: 'Rekap Best Seller & Testimoni Pelanggan',
      contentType: 'Video Pendek',
      platform: 'TikTok',
      goal: 'Penjualan',
      hookIdea: 'Kenapa item ini selalu sold out tiap awal bulan?',
    },
  ],
  captionRecommendations: [
    {
      topicTitle: '1 Kemeja Linen untuk 3 Suasana',
      platform: 'Instagram',
      captionText:
        'Punya jadwal dari kelas pagi sampai rapat organisasi sore? Kamu nggak perlu bawa banyak baju ganti. Cukup ubah outer dan alas kaki, tampilan langsung beda!\n\nMana look favoritmu: Look 1, 2, atau 3?',
      hashtags: ['#OOTDMahasiswa', '#FashionLokal', '#MixAndMatch', '#NusaWear'],
      cta: 'Tulis pilihanmu di kolom komentar dan simpan post ini buat inspirasi besok!',
    },
    {
      topicTitle: 'Tips Bahan Anti Gerah',
      platform: 'TikTok',
      captionText:
        'Biar aktivitas seharian tetap nyaman meski cuaca panas, pastikan cek komposisi bahan sebelum checkout. Menurutmu fitur bahan apa yang paling penting?',
      hashtags: ['#TipsFashion', '#Edukasitekstil', '#BajuLokal', '#TikTokFashion'],
      cta: 'Klik keranjang atau cek bio untuk lihat koleksi bahan breathable kami.',
    },
    {
      topicTitle: 'Cerita Produksi Lokal',
      platform: 'Instagram',
      captionText:
        'Setiap jahitan dibuat dengan teliti oleh pengrajin lokal kami agar nyaman dipakai bertahun-tahun. Terima kasih sudah ikut mendukung karya lokal!',
      hashtags: ['#BrandLokalIndonesia', '#BehindTheBrand', '#SlowFashionID'],
      cta: 'Bagikan ke Story kamu jika kamu bangga pakai produk lokal.',
    },
  ],
  ctaRecommendations: [
    {
      ideaTitle: '1 Kemeja Linen untuk 3 Suasana',
      ctaText: 'Simpan (Save) video ini untuk referensi OOTD minggu depan!',
      placementTip: 'Taruh di 3 detik terakhir video dan baris pertama caption.',
    },
    {
      ideaTitle: 'Tips Memilih Bahan Anti Gerah',
      ctaText: 'Komen bahan baju favoritmu biar kami bahas di episode selanjutnya!',
      placementTip: 'Ucapkan langsung di akhir voiceover untuk memicu komentar.',
    },
    {
      ideaTitle: 'Mix & Match Warna Pastel & Navy',
      ctaText: 'Klik link di bio untuk cek kode warna koleksi terbaru.',
      placementTip: 'Tampilkan di slide terakhir Carousel dengan panah visual.',
    },
    {
      ideaTitle: 'Cerita di Balik Produksi Lokal',
      ctaText: 'Follow akun ini agar tidak ketinggalan cerita koleksi berikutnya.',
      placementTip: 'Sematkan stiker Follow atau teks ringan di bagian bawah layar.',
    },
  ],
};

export const DEFAULT_RECOMMENDATIONS: ContentRecommendationItem[] = [
  {
    id: 'rec-1',
    topic: 'Edukasi & Produktivitas',
    ideaTitle: '5 Kesalahan Umum Saat Merencanakan Konten Pertama Kali',
    format: 'Carousel 6 Slide',
    platform: 'Instagram',
    whyItFits: 'Audiens pelajar & kreator pemula sangat menyukai panduan langkah demi langkah yang mudah disimpan.',
    hookExample: 'Sering bikin konten tapi sepi views? Mungkin 5 hal ini terlewat.',
    trendRelevance: 'Tinggi · Format Edukatif (+50% Engagement)',
  },
  {
    id: 'rec-2',
    topic: 'Behind the Scenes UMKM',
    ideaTitle: 'Sehari Menyiapkan Pesanan Pelanggan dari Nol sampai Kirim',
    format: 'Video Pendek (25 detik)',
    platform: 'TikTok',
    whyItFits: 'Menumbuhkan kedekatan emosional dan kepercayaan calon pembeli muda terhadap brand lokal.',
    hookExample: 'Jam 7 pagi di studio kami udah seramai ini buat siapin orderan kalian!',
    trendRelevance: 'Tinggi · Storytelling Otentik',
  },
  {
    id: 'rec-3',
    topic: 'Perbandingan & Review Jujur',
    ideaTitle: 'Bandingkan 2 Varian Produk Paling Laris Berdasarkan Kebutuhanmu',
    format: 'Reels / Shorts',
    platform: 'Instagram',
    whyItFits: 'Membantu audiens yang ragu memilih produk agar lebih cepat mengambil keputusan.',
    hookExample: 'Pilih Paket Hemat atau Paket Lengkap? Ini bedanya dalam 30 detik.',
    trendRelevance: 'Stabil · Konversi Tinggi',
  },
  {
    id: 'rec-4',
    topic: 'Tips Praktis Harian',
    ideaTitle: 'Template Jadwal Posting 1 Minggu untuk Akun Baru',
    format: 'YouTube Shorts',
    platform: 'YouTube',
    whyItFits: 'Audiens pencari edukasi membutuhkan solusi instan yang bisa langsung ditiru.',
    hookExample: 'Bingung mau upload apa besok? Screenshot jadwal 7 hari ini.',
    trendRelevance: 'Tinggi · Mudah Dibagikan',
  },
  {
    id: 'rec-5',
    topic: 'Interaksi Komunitas',
    ideaTitle: 'Tanya Jawab Mitos vs Fakta Seputar Niche Kamu',
    format: 'Instagram Story + Reels',
    platform: 'Instagram',
    whyItFits: 'Mendorong audiens berpartisipasi aktif lewat stiker polling dan kolom komentar.',
    hookExample: 'Katanya posting malam selalu sepi? Yuk kita buktikan datanya!',
    trendRelevance: 'Tinggi · Pemicu Komentar',
  },
];

export const DEFAULT_METRICS: PerformanceMetrics = {
  strategyId: 'sample-fashion-brand-2026',
  publishedCount: 18,
  totalEngagement: 4820,
  reach: 34500,
  impression: 52800,
  growthPercentage: 50,
  weeklyTrend: [
    { label: 'Mgg 1', engagement: 640, reach: 5200 },
    { label: 'Mgg 2', engagement: 920, reach: 7400 },
    { label: 'Mgg 3', engagement: 1380, reach: 9600 },
    { label: 'Mgg 4', engagement: 1880, reach: 12300 },
  ],
  formatBreakdown: [
    { format: 'Reels / Video Pendek', engagementRate: 6.8, postsCount: 8 },
    { format: 'Carousel Edukasi', engagementRate: 5.4, postsCount: 5 },
    { format: 'TikTok Storytelling', engagementRate: 7.2, postsCount: 3 },
    { format: 'Story Interaktif', engagementRate: 3.9, postsCount: 2 },
  ],
};

export const DEFAULT_EVALUATION: StrategyEvaluationResult = {
  bestPerformingContent:
    'Video pendek edukasi & styling ("1 Kemeja untuk 3 Suasana") mencatat tingkat simpan (save) dan bagikan tertinggi pada jam publikasi 19.30 WIB.',
  mostPopularFormat:
    'Video Pendek Vertikal (Reels & TikTok Storytelling) dengan rata-rata engagement rate 7.0% diikuti Carousel Edukasi sebesar 5.4%.',
  strengths: [
    'Hook pada 3 detik pertama berhasil menahan audiens pelajar dan pekerja muda.',
    'Tema edukatif memiliki lonjakan interaksi +50% dibandingkan konten promosi langsung.',
    'Konsistensi jadwal sore–malam hari sesuai dengan waktu aktif utama target audiens.',
  ],
  improvementRecommendations: [
    'Tingkatkan porsi CTA yang mendorong komentar spesifik di akhir video.',
    'Tambahkan variasi Carousel perbandingan produk untuk menangkap audiens yang suka membaca detail.',
    'Uji publikasi tambahan pada akhir pekan pagi (09.30 WIB) untuk menjangkau segmen pekerja.',
  ],
  nextContentSuggestions: [
    'Seri "Tanya Jawab Komentar" untuk menjawab pertanyaan audiens dari video sebelumnya.',
    'Kolaborasi micro-creator mahasiswa untuk memperkuat bukti sosial produk.',
    'Mini-series edukasi 3 bagian yang saling terhubung setiap hari Senin, Rabu, dan Jumat.',
  ],
};

export const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Insight Hari Ini',
    message: 'Engagement konten edukasi meningkat 50% dibandingkan periode sebelumnya.',
    timeLabel: 'Baru saja',
    read: false,
    targetTab: 'laporan',
  },
  {
    id: 'notif-2',
    title: 'Waktu Publikasi Optimal',
    message: 'Target audiensmu paling aktif di Instagram pada pukul 19.00–21.00 WIB.',
    timeLabel: '1 jam lalu',
    read: false,
    targetTab: 'analisis',
  },
  {
    id: 'notif-3',
    title: 'Pengingat Jadwal Strategi',
    message: 'Waktunya meninjau kalender konten minggu ini di proyek Strategi Konten Fashion Brand.',
    timeLabel: 'Hari ini',
    read: true,
    targetTab: 'beranda',
  },
];

export const DEFAULT_AUDIENCE_RESULT: AudienceAnalysisResult | null = null;
