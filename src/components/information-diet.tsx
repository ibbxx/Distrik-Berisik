import { EditableCopy } from '@/components/editable-copy'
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
      <h2 id='diet-calculator'><EditableCopy group="Information Diet" initial={"Kalkulator konsumsi informasi"}>{copy("Kalkulator konsumsi informasi")}</EditableCopy></h2>
      <p className='db-muted'><EditableCopy group='Information Diet' initial='Geser waktu layar dan porsi konsumsi informasi untuk melihat perubahan perkiraan jam dan hari per tahun.' /></p>
      <div className='db-diet-control'>
        <label htmlFor='diet-hours'><EditableCopy group="Information Diet" initial={"Waktu layar per hari"}>{copy("Waktu layar per hari")}</EditableCopy></label>
        <span aria-hidden='true'>{hours}<EditableCopy group="Information Diet" initial={" jam"}>{copy(" jam")}</EditableCopy></span>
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
        <label htmlFor='diet-share'><EditableCopy group="Information Diet" initial={"Porsi konsumsi informasi"}>{copy("Porsi konsumsi informasi")}</EditableCopy></label>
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
        <p><strong>{numberFormat.format(Math.round(annualHours))}</strong><EditableCopy group="Information Diet" initial={" jam per tahun"}>{copy(" jam per tahun")}</EditableCopy></p>
        <p>{dayFormat.format(annualDays)}<EditableCopy group="Information Diet" initial={" hari per tahun"}>{copy(" hari per tahun")}</EditableCopy></p>
      </div>
      <p className='db-muted'><EditableCopy group="Information Diet" initial={"Estimasi berdasarkan kebiasaan yang Anda masukkan untuk membantu refleksi."}>{copy("Estimasi berdasarkan kebiasaan yang Anda masukkan untuk membantu refleksi.")}</EditableCopy></p>
    </section>
  )
}
