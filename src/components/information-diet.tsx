import { useCopy } from '@/content/cms-context'
import { useState } from 'react'
import { estimateInformationDiet } from '@/content/blueprint'

const numberFormat = new Intl.NumberFormat('id-ID')
const dayFormat = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export default function InformationDiet() {
  const copy = useCopy("Information Diet")
  const [dailyHours, setDailyHours] = useState(5)
  const [informationShare, setInformationShare] = useState(40)
  const { annualHours, annualDays } = estimateInformationDiet(dailyHours, informationShare)
  const hours = numberFormat.format(dailyHours)

  return (
    <section className='db-card db-quiz' aria-labelledby='diet-calculator'>
      <h2 id='diet-calculator'>{copy("Kalkulator konsumsi informasi")}</h2>
      <div className='db-diet-control'>
        <label htmlFor='diet-hours'>{copy("Waktu layar per hari")}</label>
        <span aria-hidden='true'>{hours}{copy(" jam")}</span>
        <input
          id='diet-hours'
          type='range'
          min={0}
          max={16}
          step={0.5}
          value={dailyHours}
          aria-valuetext={hours + ' jam per hari'}
          onChange={event => setDailyHours(event.currentTarget.valueAsNumber)}
        />
      </div>
      <div className='db-diet-control'>
        <label htmlFor='diet-share'>{copy("Porsi konsumsi informasi")}</label>
        <span aria-hidden='true'>{informationShare}%</span>
        <input
          id='diet-share'
          type='range'
          min={0}
          max={100}
          step={5}
          value={informationShare}
          aria-valuetext={informationShare + ' persen'}
          onChange={event => setInformationShare(event.currentTarget.valueAsNumber)}
        />
      </div>
      <div className='db-diet-estimate' role='status' aria-atomic='true'>
        <p><strong>{numberFormat.format(Math.round(annualHours))}</strong>{copy(" jam per tahun")}</p>
        <p>{dayFormat.format(annualDays)}{copy(" hari per tahun")}</p>
      </div>
      <p className='db-muted'>{copy("Estimasi berdasarkan kebiasaan yang Anda masukkan untuk membantu refleksi.")}</p>
    </section>
  )
}
