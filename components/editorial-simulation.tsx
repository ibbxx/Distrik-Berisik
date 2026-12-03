import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { InkButton } from '@/components/ui/elias-author-hero'

const decisions = [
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

export default function EditorialSimulation() {
  const [selected, setSelected] = useState<number | null>(null)
  const [reviewed, setReviewed] = useState(false)
  const question = useRef<HTMLLegendElement>(null)
  const feedbackHeading = useRef<HTMLHeadingElement>(null)
  const response = reviewed && selected !== null ? decisions[selected] : undefined

  useEffect(() => {
    if (reviewed) feedbackHeading.current?.focus()
  }, [reviewed])

  function checkDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selected !== null) setReviewed(true)
  }

  function retry() {
    setSelected(null)
    setReviewed(false)
    question.current?.focus()
  }

  return (
    <form className='db-card db-quiz' onSubmit={checkDecision} aria-label='Simulasi editorial'>
      <h2>Video viral, lokasi dan tanggal belum jelas</h2>
      <p>Sebuah video unggahan ulang diklaim memperlihatkan jembatan kota runtuh pagi ini. Unggahan tidak mencantumkan lokasi atau tanggal.</p>
      <fieldset>
        <legend ref={question} tabIndex={-1}>Apa tindakan pertama Anda sebelum publikasi?</legend>
        {decisions.map(({ label }, index) => (
          <label className='db-quiz-option' key={label}>
            <input
              type='radio'
              name='editorial-decision'
              checked={selected === index}
              onChange={() => { setSelected(index); setReviewed(false) }}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <div className='db-actions'>
        <InkButton type='submit' label='Lihat umpan balik' disabled={selected === null || reviewed} />
      </div>
      {response && (
        <div className='db-quiz-result-block'>
          <h3 ref={feedbackHeading} tabIndex={-1} aria-describedby='editorial-feedback'>Umpan balik</h3>
          <p id='editorial-feedback'>{response.feedback}</p>
          <div className='db-actions'>
            <InkButton href='/tools/quality-check' label='Lanjut ke Quality Check' />
            <button type='button' className='db-text-link db-quiz-text-button' onClick={retry}>Coba lagi</button>
          </div>
        </div>
      )}
    </form>
  )
}
