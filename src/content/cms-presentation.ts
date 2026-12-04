// These keys are routing, identifiers or visual configuration. Translate a name only at its point of display.
const fixedKeys = new Set(['path', 'href', 'program', 'tool', 'art', 'colors', 'slug', 'role'])

export function mapCopy<T>(data: T, copy: (initial: string) => string): T {
  if (typeof data === 'string') return copy(data) as T
  if (Array.isArray(data)) return data.map(value => mapCopy(value, copy)) as T
  if (data && typeof data === 'object') {
    return Object.fromEntries(Object.entries(data).map(([key, value]) => [key, fixedKeys.has(key) ? value : mapCopy(value, copy)])) as T
  }
  return data
}

export const simulationDecisions = [
  {
    label: 'Publikasikan dengan catatan bahwa klaim masih perlu diverifikasi.',
    feedback: 'Menyebarkan klaim sebelum mengecek bukti dapat memperluas informasi yang keliru. Tahan publikasi sambil menelusuri sumber.'
  },
  {
    label: 'Telusuri unggahan asli, periksa waktu dan lokasi, lalu cari konfirmasi independen.',
    feedback: 'Ini langkah awal yang tepat. Catat apa yang sudah terverifikasi, lalu gunakan checklist editorial sebelum mengambil keputusan publikasi.'
  },
  {
    label: 'Pakai unggahan lain yang memuat video yang sama sebagai konfirmasi.',
    feedback: 'Unggahan berulang dapat berasal dari satu sumber. Cari bukti atau narasumber yang bisa mengonfirmasi kejadian secara independen.'
  }
]
