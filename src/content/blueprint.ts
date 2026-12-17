export const chapter = '2027 / A New Chapter'
export const heroDescription = 'An ecosystem for creators, journalists, and media organizations to connect, grow, and shape the future of information.'
export const manifestoTitle = 'The World Is Already Loud. Make Your Voice Matter.'
export const allianceTitle = 'Independent, but Never Alone.'
export const programsTitle = 'Invest in the People Behind the Information.'
export const toolsTitle = 'Better Stories. Better Information.'
export const researchQuestion = 'What happens to people after we capture their attention?'
export const insightsTitle = 'Stay Informed. Stay Curious.'
export const supportTitle = 'Better Information. Better-Informed Societies.'
export const findPath = { title: 'Find Your Path', path: '/tools/find-your-path' }
export const joinPath = '/alliance/apply'
export const sessionPath = '/alliance/discovery-session'

export const segments = [
  {
    title: 'Creator',
    path: '/alliance/creators',
    description: 'Create with substance. Grow with purpose.',
    audience: 'Kreator video, podcast, tulisan, newsletter, dan konten edukasi, baik yang baru mulai maupun yang sudah berkarya.',
    challenge: 'Menentukan fokus, membangun riset yang bisa dipertanggungjawabkan, dan menjaga keberlanjutan karya.',
    benefits: 'Pelajari dasar jurnalistik, storytelling, dan cara mengembangkan karya bersama rekan lintas bidang.',
    program: '/programs/cjdp',
    tool: '/tools/creator-dna'
  },
  {
    title: 'Journalist',
    path: '/alliance/journalists',
    description: 'Strengthen your craft. Expand your horizons.',
    audience: 'Jurnalis dari berbagai tahap karier yang ingin memperdalam peliputan dan menjangkau audiens baru.',
    challenge: 'Mengembangkan peliputan, format digital, distribusi, dan kolaborasi di tengah perubahan industri.',
    benefits: 'Perluas keterampilan digital storytelling, jejaring, dan wawasan pengembangan karier.',
    program: '/programs/media-exchange',
    tool: '/tools/quality-check'
  },
  {
    title: 'Media',
    path: '/alliance/media',
    description: 'Build better media. Shape the future.',
    audience: 'Organisasi media mainstream, digital-native, independen, podcast, dan creator-led.',
    challenge: 'Mengembangkan tim, menguji format, menjalani transformasi digital, dan memahami kebutuhan audiens.',
    benefits: 'Jajaki pengembangan tim, strategi audiens, pertukaran pengetahuan, dan kolaborasi institusional.',
    program: '/programs/media-exchange',
    tool: sessionPath
  }
] as const

export const sessions = [
  { audience: 'Starter', title: 'Discovery Session', description: 'Untuk kreator dan jurnalis pada tahap Starter.' },
  { audience: 'Growing', title: 'Development Session', description: 'Untuk kreator dan jurnalis pada tahap Growing.' },
  { audience: 'Established', title: 'Strategic Conversation', description: 'Untuk kreator dan jurnalis pada tahap Established.' },
  { audience: 'Media', title: 'Institutional Discovery Session', description: 'Untuk organisasi media di semua tahap.' }
]

export const editorialSimulation = {
  title: 'Simulasi Editorial',
  path: '/tools/editorial-simulation',
  description: 'Latih keputusan verifikasi sebelum memublikasikan klaim dari sebuah video viral.'
}

export const toolsOverview = [
  { ...findPath, description: 'Jawab empat pertanyaan dan dapatkan langkah berikutnya sebagai kreator, jurnalis, atau organisasi media.', output: 'Rencana tiga langkah yang bisa diunduh, rekomendasi program atau jalur dukungan, dan jenis sesi yang sesuai.' },
  { title: 'Creator DNA', path: '/tools/creator-dna', description: 'Jawab enam pertanyaan untuk melihat kecenderungan berkarya sebagai Investigator, Explainer, atau Commentator.', output: 'Peran dengan skor tertinggi dan persentase untuk ketiga peran, yang bisa diunduh.' },
  { title: 'Quality Check', path: '/tools/quality-check', description: 'Tinjau karya dengan enam kriteria editorial, lalu unduh checklist untuk disimpan.', output: 'Jumlah kriteria yang sudah diperiksa dan daftar centang yang bisa diunduh, termasuk kriteria yang masih kosong.' },
  { title: 'Information Diet', path: '/tools/information-diet', description: 'Hitung perkiraan jam dan hari per tahun yang Anda gunakan untuk mengonsumsi informasi.', output: 'Estimasi waktu konsumsi informasi dalam jam dan hari per tahun, diperbarui saat penggeser diubah.' }
]

export const pathChoiceHelp = [
  'Peran menentukan pilihan kebutuhan berikutnya. Tim media mendapat rencana kerja dan jenis sesi untuk organisasi.',
  'Tingkat pengalaman menentukan jenis sesi untuk kreator dan jurnalis. Jika belum punya kebutuhan khusus, tingkat ini juga membantu memilih rekomendasi awal.',
  'Format membantu menyesuaikan isi rencana tiga langkah. Anda bisa melewati pilihan ini.',
  'Kebutuhan utama menentukan rekomendasi. Misalnya, Find My People mengarah ke Alliance dan Explore Global Opportunities mengarah ke Creator Media Exchange.'
] as const

export const pathQuestions = [
  { title: 'What best describes you?', options: segments.map(segment => segment.title) },
  { title: 'What’s your level?', options: ['Starter', 'Growing', 'Established'] },
  {
    title: 'Tentukan format karya atau jenis media',
    branches: [
      { title: 'What do you create or want to create?', options: ['Short-form Video', 'Long-form Video', 'Podcast', 'Writing & Newsletter', 'News Reporting', 'Documentary', 'Not sure yet'] },
      { title: 'What kind of media?', options: ['Mainstream Media', 'Digital-native Media', 'Creator-led Media', 'Podcast Media', 'Independent Publisher', 'Media in Development', 'Other'] }
    ]
  },
  {
    title: 'What do you need right now?',
    branches: [
      { title: 'Creator / Journalist', options: ['Get Started', 'Improve My Skills', 'Find My People', 'Build a Sustainable Career', 'Explore Global Opportunities', 'Contribute'] },
      { title: 'Media', options: ['Build Our Media', 'Develop Our Team', 'Reach New Audiences', 'Innovate Our Content', 'Explore Global Opportunities', 'Collaborate'] }
    ]
  }
] as const

export const pathRecommendations = {
  exchange: { title: 'Creator Media Exchange', description: 'Jajaki pertukaran pengetahuan dan kolaborasi lintas media. Buka detail program untuk melihat status dan persyaratannya.', path: '/programs/media-exchange', label: 'Lihat Media Exchange' },
  alliance: { title: 'Alliance', description: 'Temukan jejaring kreator dan jurnalis, manfaat keanggotaan individu, serta cara menyiapkan aplikasi.', path: '/alliance', label: 'Jelajahi Alliance' },
  partnership: { title: 'Kemitraan media', description: 'Jajaki bentuk kolaborasi melalui jalur kemitraan dan percakapan institusional.', path: '/support/partnership', label: 'Lihat jalur kemitraan' },
  institutional: { title: 'Pemetaan kebutuhan institusi', description: 'Petakan kebutuhan tim, format, dan audiens. Pelajari Institutional Discovery Session untuk mengetahui langkah selanjutnya.', path: sessionPath, label: 'Lihat informasi sesi' },
  cjdp: { title: 'Creator Journalism Development Program (CJDP)', description: 'Pelajari fokus program untuk memperkuat riset, storytelling, dan dampak karya.', path: '/programs/cjdp', label: 'Lihat CJDP' },
  contribute: { title: 'Mentoring atau kolaborasi', description: 'Jajaki cara berbagi pengalaman, mendampingi rekan, atau mengembangkan karya bersama melalui Strategic Conversation.', path: sessionPath, label: 'Lihat informasi sesi' },
  starter: { title: 'Panduan untuk memulai', description: 'Ikuti tiga langkah roadmap dan gunakan panduan praktik untuk membangun karya pertama.', path: '/tools', label: 'Jelajahi Tools' }
}

export const roadmaps = {
  media: { title: 'Media', steps: ['Tinjau misi editorial.', 'Petakan kebutuhan tim dan audiens.', 'Identifikasi peluang pengembangan dan kolaborasi.'] },
  podcast: { title: 'Podcast', steps: ['Tentukan konsep dan audiens.', 'Kembangkan riset dan format episode.', 'Rencanakan episode pertama atau berikutnya.'] },
  reporting: { title: 'Starter · video atau peliputan', steps: ['Tentukan fokus liputan.', 'Pelajari verifikasi sumber dan informasi.', 'Produksi karya pertama.'] },
  general: { title: 'Kreator dan jurnalis · umum', steps: ['Tentukan fokus dan tujuan.', 'Bangun keterampilan riset dan storytelling.', 'Kembangkan karya berikutnya.'] }
}

type PathAnswer = string | null
export type PathDraft = { step: number; answers: PathAnswer[] }
export const emptyPathDraft: PathDraft = { step: 0, answers: [] }
export const pathDraftStorageKey = 'distrik-berisik:find-your-path:v1'

export function getPathQuestion(step: number, segment?: PathAnswer): { title: string; options: readonly string[] } | undefined {
  const question = pathQuestions[step]
  if (!question || 'options' in question) return question

  const branch = question.branches[segment === 'Media' ? 1 : 0]
  return { title: step === 3 ? question.title : branch.title, options: branch.options }
}

export function restorePathDraft(value: string | null): PathDraft {
  if (!value) return emptyPathDraft

  try {
    const { step, answers } = JSON.parse(value)
    if (!Array.isArray(answers) || answers.length > pathQuestions.length
      || !Number.isInteger(step) || step < 0 || step > answers.length) return emptyPathDraft

    const valid = answers.every((answer, index) =>
      (index === 2 && answer === null) || getPathQuestion(index, answers[0])?.options.includes(answer)
    )
    return valid ? { step, answers } : emptyPathDraft
  } catch {
    return emptyPathDraft
  }
}

export function updatePathAnswer(draft: PathDraft, answer: PathAnswer): PathDraft {
  const answers = [...draft.answers]
  if (draft.step === 0 && answer !== answers[0]) answers.splice(2)
  answers[draft.step] = answer
  return { ...draft, answers }
}

export function getSessionForProfile(segment: PathAnswer, level: PathAnswer) {
  return sessions.find(item => item.audience === (segment === 'Media' ? 'Media' : level)) ?? sessions[0]
}

export function getPathResult([segment, level, format, need]: readonly PathAnswer[]) {
  const media = segment === 'Media'
  const starter = level === 'Starter'
  const session = getSessionForProfile(segment, level)
  const { exchange, alliance, partnership, institutional, cjdp, contribute, starter: starterResources } = pathRecommendations

  let recommendation = cjdp
  if (need === 'Explore Global Opportunities') recommendation = exchange
  else if (need === 'Find My People') recommendation = alliance
  else if (media) recommendation = need === 'Collaborate' ? partnership : institutional
  else if (level === 'Established' && need === 'Contribute') recommendation = contribute
  else if (starter) recommendation = starterResources

  let roadmapKey: keyof typeof roadmaps = 'general'
  if (media) roadmapKey = 'media'
  else if (format === 'Podcast') roadmapKey = 'podcast'
  else if (starter && (format === 'Short-form Video' || format === 'Long-form Video' || format === 'News Reporting')) roadmapKey = 'reporting'

  return { recommendation, roadmap: roadmaps[roadmapKey], roadmapKey, session, starter }
}

export const qualityCriteria = [
  { title: 'Accuracy', description: 'Fakta dan sumber diperiksa.' },
  { title: 'Context', description: 'Konteks cukup.' },
  { title: 'Integrity', description: 'Informasi disajikan tanpa manipulasi.' },
  { title: 'Transparency', description: 'Sumber dan konflik kepentingan yang relevan dijelaskan.' },
  { title: 'Humanity', description: 'Privasi dan martabat dipertimbangkan.' },
  { title: 'Public Value', description: 'Karya membantu audiens memahami.' }
]

export function estimateInformationDiet(dailyHours: number, informationShare: number) {
  const annualHours = dailyHours * informationShare / 100 * 365
  return { annualHours, annualDays: annualHours / 24 }
}

export const researchAreas = [
  { title: 'Healthy Professionals', description: 'Kompetensi, independensi, kesejahteraan, dan keberlanjutan kerja.' },
  { title: 'Healthy Journalism', description: 'Kredibilitas, integritas, inovasi, dan kepentingan publik.' },
  { title: 'Healthy Audiences', description: 'Pengetahuan, pemahaman, literasi, dan kemampuan audiens untuk mengambil keputusan.' }
]

export const publicationTypes = ['Research Papers', 'Industry Reports', 'Data & Trends', 'Experiments', 'Research Notes', 'Policy & Recommendations']
export const proposedProjects = ['Beyond Views', 'Journalism Atlas', 'Information Diet', 'State of Creator Journalism in Indonesia']

export const rubrics = [
  { title: 'Media Watch', description: 'Newsroom, platform, dan regulasi.', sample: 'How Newsrooms Can Work with Independent Creators' },
  { title: 'Creator Economy', description: 'Karier, bisnis, dan monetisasi.', sample: 'Beyond Views: Building a Sustainable Creator Career' },
  { title: 'Future of Journalism', description: 'Inovasi, etika, dan kepercayaan.', sample: 'Is Creator Journalism the Future of News?' },
  { title: 'Digital Society', description: 'AI, algoritma, dan atensi.', sample: 'What Is the Cost of Our Attention?' },
  { title: 'Behind the Story', description: 'Riset, verifikasi, dan produksi.', sample: 'Before the Story Goes Live' },
  { title: 'People & Media', description: 'Profil orang dan organisasi media.', sample: 'Meet the People Building Independent Media' },
  { title: 'The Playbook', description: 'Panduan praktis untuk berkarya.', sample: 'Your First Podcast: From Idea to Episode' },
  { title: 'Opportunities', description: 'Fellowship, hibah, dan pelatihan.', sample: 'A Guide to International Journalism Fellowships' }
]

export const editorialFormats = [
  { title: 'Berisik Brief', description: 'Newsletter.' },
  { title: 'Berisik Report', description: 'Laporan.' },
  { title: 'Berisik Watch', description: 'Pemantauan.' },
  { title: 'Berisik 101', description: 'Edukasi.' },
  { title: 'Cek Dulu', description: 'Verifikasi.' },
  { title: 'Behind the Creator', description: 'Profil dan proses kerja kreator.' },
  { title: 'Behind the Media', description: 'Profil dan proses kerja organisasi media.' },
  { title: 'BerisiX', description: 'Forum.' }
]

export const supportRoutes = [
  {
    title: 'Fund Our Mission', path: '/support/funding',
    description: 'Dukungan dana untuk misi Distrik Berisik dari individu atau yayasan.',
    details: ['Area yang ingin didukung', 'Nama dan kanal kontak', 'Perkiraan nominal, jika sudah ada'],
    status: 'Kanal donasi langsung menunggu kesiapan proses resmi.'
  },
  {
    title: 'Partner with Us', path: '/support/partnership',
    description: 'Kemitraan institusional melalui kolaborasi, keahlian, dan akses.',
    details: ['Nama organisasi', 'Tujuan dan bentuk kolaborasi', 'Nama dan kanal kontak'],
    status: 'Distrik Berisik menjaga independensi keputusan editorial dalam setiap kemitraan.'
  },
  {
    title: 'Power Our Work', path: '/support/resources',
    description: 'Dukungan sumber daya seperti teknologi, lisensi, ruang, keahlian, atau layanan.',
    details: ['Organisasi atau penyedia', 'Jenis dan cakupan sumber daya yang ditawarkan', 'Nama dan kanal kontak'],
    status: 'Dukungan sumber daya dan penawaran komersial ditinjau sesuai bentuknya.'
  }
] as const
