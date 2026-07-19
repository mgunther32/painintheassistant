import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { PageHeader } from '../components/Layout'
import { Card, Button, Sheet } from '../components/ui'
import { GOAL_LABELS } from '../lib/nutrition'
import { ACHIEVEMENTS } from '../lib/achievements'
import {
  Pill,
  Library,
  Trophy,
  User,
  Moon,
  Sun,
  Download,
  Upload,
  Trash2,
  ChevronRight,
  Github,
  Info,
} from 'lucide-react'

export default function More() {
  const nav = useNavigate()
  const profile = useStore((s) => s.profile)!
  const theme = useStore((s) => s.theme)
  const toggleTheme = useStore((s) => s.toggleTheme)
  const exportData = useStore((s) => s.exportData)
  const importData = useStore((s) => s.importData)
  const resetAll = useStore((s) => s.resetAll)
  const achievements = useStore((s) => s.achievements)

  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [importMsg, setImportMsg] = useState<string | null>(null)

  const doExport = () => {
    const blob = new Blob([exportData()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fitforge-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const doImport = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const ok = importData(String(reader.result))
      setImportMsg(ok ? 'Backup restored successfully.' : 'Could not read that file.')
    }
    reader.readAsText(file)
  }

  const unlockedCount = Object.keys(achievements).length

  return (
    <div className="animate-fade-up">
      <PageHeader title="More" />

      {/* Profile card */}
      <Card className="mb-5 flex items-center gap-4" onClick={() => nav('/profile')}>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-2xl font-black text-white">
          {profile.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-lg font-bold text-ink">{profile.name}</div>
          <div className="text-sm text-soft">
            {GOAL_LABELS[profile.goal]} · {profile.daysPerWeek} days/week
          </div>
        </div>
        <ChevronRight className="text-faint" />
      </Card>

      {/* Menu */}
      <div className="mb-5 space-y-2">
        <MenuRow icon={<Pill size={20} />} label="Supplements" desc="Recommendations for your goal" onClick={() => nav('/supplements')} />
        <MenuRow icon={<Library size={20} />} label="Exercise Library" desc="Browse all exercises" onClick={() => nav('/exercises')} />
        <MenuRow
          icon={<Trophy size={20} />}
          label="Achievements"
          desc={`${unlockedCount}/${ACHIEVEMENTS.length} unlocked`}
          onClick={() => nav('/achievements')}
        />
        <MenuRow icon={<User size={20} />} label="Profile & Goals" desc="Edit your details" onClick={() => nav('/profile')} />
      </div>

      {/* Settings */}
      <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-soft">Settings</h3>
      <div className="mb-5 space-y-2">
        <Card className="flex items-center justify-between py-3">
          <div className="flex items-center gap-3">
            <span className="text-brand-400">{theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}</span>
            <span className="font-semibold text-ink">Appearance</span>
          </div>
          <button
            onClick={toggleTheme}
            className="rounded-full bg-card2 px-4 py-1.5 text-sm font-semibold text-ink active:scale-95"
          >
            {theme === 'dark' ? 'Dark' : 'Light'}
          </button>
        </Card>
        <MenuRow icon={<Download size={20} />} label="Export Backup" desc="Save your data as a file" onClick={doExport} />
        <MenuRow icon={<Upload size={20} />} label="Import Backup" desc="Restore from a file" onClick={() => fileRef.current?.click()} />
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) doImport(f)
            e.target.value = ''
          }}
        />
      </div>

      {/* Danger */}
      <button
        onClick={() => setConfirmReset(true)}
        className="mb-5 flex w-full items-center gap-3 rounded-2xl border border-danger/30 bg-danger/10 p-4 text-danger active:scale-[0.98]"
      >
        <Trash2 size={20} />
        <div className="text-left">
          <div className="font-semibold">Reset All Data</div>
          <div className="text-xs opacity-80">Delete everything and start over</div>
        </div>
      </button>

      {/* About */}
      <div className="rounded-2xl bg-card2 p-4 text-center text-xs text-soft">
        <div className="mb-1 text-base font-bold text-gradient">FitForge</div>
        <p>Your data lives only on this device (offline-first). Add to your home screen for the full app experience.</p>
        <div className="mt-3 flex items-center justify-center gap-4">
          <a
            href="https://github.com/mgunther32/painintheassistant"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-soft"
          >
            <Github size={14} /> Source
          </a>
          <span className="flex items-center gap-1">
            <Info size={14} /> v1.0
          </span>
        </div>
      </div>

      <div className="h-4" />

      <Sheet open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset everything?">
        <p className="text-sm text-soft">
          This permanently deletes your profile, workouts, history, and nutrition logs on this device. Consider
          exporting a backup first. This can't be undone.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="secondary" full onClick={() => setConfirmReset(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            full
            onClick={() => {
              resetAll()
              setConfirmReset(false)
            }}
          >
            <Trash2 size={18} /> Reset
          </Button>
        </div>
      </Sheet>

      <Sheet open={!!importMsg} onClose={() => setImportMsg(null)} title="Import">
        <p className="text-sm text-soft">{importMsg}</p>
        <Button full className="mt-5" onClick={() => setImportMsg(null)}>
          OK
        </Button>
      </Sheet>
    </div>
  )
}

function MenuRow({
  icon,
  label,
  desc,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  desc: string
  onClick: () => void
}) {
  return (
    <Card className="flex items-center gap-3 py-3.5" onClick={onClick}>
      <span className="text-brand-400">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="font-semibold text-ink">{label}</div>
        <div className="truncate text-xs text-soft">{desc}</div>
      </div>
      <ChevronRight className="text-faint" size={18} />
    </Card>
  )
}
