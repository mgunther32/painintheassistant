import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { Card } from '../components/ui'
import { ACHIEVEMENTS } from '../lib/achievements'
import { cx, formatDate } from '../lib/utils'
import { ArrowLeft, Lock } from 'lucide-react'

export default function Achievements() {
  const nav = useNavigate()
  const achievements = useStore((s) => s.achievements)
  const unlockedCount = Object.keys(achievements).length

  return (
    <div className="animate-fade-up">
      <div className="flex items-center gap-1 pt-2">
        <button onClick={() => nav(-1)} className="flex items-center gap-1 text-soft active:text-ink">
          <ArrowLeft size={20} /> Back
        </button>
      </div>
      <h1 className="mb-1 mt-3 text-2xl font-extrabold tracking-tight text-ink">Achievements</h1>
      <p className="mb-5 text-sm text-soft">
        {unlockedCount} of {ACHIEVEMENTS.length} unlocked
      </p>

      <div className="mb-5 h-2.5 overflow-hidden rounded-full bg-card2">
        <div
          className="h-full rounded-full bg-brand-gradient transition-all"
          style={{ width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {ACHIEVEMENTS.map((a) => {
          const at = achievements[a.id]
          const unlocked = !!at
          return (
            <Card key={a.id} className={cx('text-center', !unlocked && 'opacity-60')}>
              <div className={cx('text-4xl', !unlocked && 'grayscale')}>{unlocked ? a.icon : '🔒'}</div>
              <div className="mt-2 font-bold text-ink">{a.name}</div>
              <div className="text-xs text-soft">{a.description}</div>
              {unlocked ? (
                <div className="mt-1.5 text-[10px] font-medium text-brand-400">Unlocked {formatDate(at)}</div>
              ) : (
                <div className="mt-1.5 flex items-center justify-center gap-1 text-[10px] text-faint">
                  <Lock size={10} /> Locked
                </div>
              )}
            </Card>
          )
        })}
      </div>
      <div className="h-4" />
    </div>
  )
}
