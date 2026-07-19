import { useMemo, useState } from 'react'
import { useStore } from '../store/useStore'
import { PageHeader } from '../components/Layout'
import { Card, Button, Sheet, Chip, ProgressRing, inputClass, Field } from '../components/ui'
import { FOODS, FOOD_CATEGORIES } from '../data/foods'
import { calcTargets, recommendedWaterMl } from '../lib/nutrition'
import { dayKey } from '../lib/utils'
import type { FoodItem } from '../types'
import { Plus, Droplets, ChevronLeft, ChevronRight, Search, Trash2, UtensilsCrossed } from 'lucide-react'

export default function Nutrition() {
  const profile = useStore((s) => s.profile)!
  const nutrition = useStore((s) => s.nutrition)
  const addFood = useStore((s) => s.addFood)
  const removeFood = useStore((s) => s.removeFood)
  const addWater = useStore((s) => s.addWater)
  const setWater = useStore((s) => s.setWater)

  const [offset, setOffset] = useState(0)
  const [adding, setAdding] = useState(false)

  const key = useMemo(() => dayKey(Date.now() + offset * 86400000), [offset])
  const day = nutrition[key]
  const entries = day?.entries ?? []
  const targets = calcTargets(profile)
  const waterGoal = recommendedWaterMl(profile)
  const water = day?.waterMl ?? 0

  const totals = entries.reduce(
    (a, e) => ({
      cal: a.cal + e.calories * e.qty,
      p: a.p + e.protein * e.qty,
      c: a.c + e.carbs * e.qty,
      f: a.f + e.fat * e.qty,
    }),
    { cal: 0, p: 0, c: 0, f: 0 },
  )

  const dateLabel =
    offset === 0
      ? 'Today'
      : offset === -1
        ? 'Yesterday'
        : new Date(Date.now() + offset * 86400000).toLocaleDateString(undefined, {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })

  return (
    <div className="animate-fade-up">
      <PageHeader title="Fuel" subtitle="Nutrition & hydration" />

      {/* Day switcher */}
      <div className="mb-4 flex items-center justify-between rounded-2xl bg-card2 p-1">
        <button onClick={() => setOffset((o) => o - 1)} className="rounded-xl p-2 text-soft active:scale-90">
          <ChevronLeft size={20} />
        </button>
        <span className="text-sm font-bold text-ink">{dateLabel}</span>
        <button
          onClick={() => setOffset((o) => Math.min(0, o + 1))}
          disabled={offset === 0}
          className="rounded-xl p-2 text-soft active:scale-90 disabled:opacity-30"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Calories ring + macros */}
      <Card className="mb-4">
        <div className="flex items-center gap-4">
          <ProgressRing
            value={totals.cal / targets.calories}
            size={128}
            label={<span className="text-2xl">{Math.round(totals.cal)}</span>}
            sublabel={`/ ${targets.calories}`}
          />
          <div className="flex-1 space-y-3">
            <MacroBar label="Protein" value={totals.p} goal={targets.protein} color="#34d399" />
            <MacroBar label="Carbs" value={totals.c} goal={targets.carbs} color="#60a5fa" />
            <MacroBar label="Fat" value={totals.f} goal={targets.fat} color="#f59e0b" />
          </div>
        </div>
        <div className="mt-3 text-center text-xs text-soft">
          {Math.max(0, targets.calories - Math.round(totals.cal))} kcal remaining
        </div>
      </Card>

      {/* Water */}
      <Card className="mb-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-ink">
            <Droplets size={18} className="text-info" /> Water
          </div>
          <span className="text-sm text-soft">
            {(water / 1000).toFixed(2)} / {(waterGoal / 1000).toFixed(1)} L
          </span>
        </div>
        <div className="mb-3 h-2.5 overflow-hidden rounded-full bg-card2">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${Math.min(100, (water / waterGoal) * 100)}%`, background: '#22d3ee' }}
          />
        </div>
        <div className="flex gap-2">
          <button onClick={() => addWater(key, 250)} className="flex-1 rounded-xl bg-card2 py-2 text-sm font-semibold text-info active:scale-95">
            +250ml
          </button>
          <button onClick={() => addWater(key, 500)} className="flex-1 rounded-xl bg-card2 py-2 text-sm font-semibold text-info active:scale-95">
            +500ml
          </button>
          <button onClick={() => setWater(key, Math.max(0, water - 250))} className="rounded-xl bg-card2 px-4 py-2 text-sm font-semibold text-faint active:scale-95">
            −
          </button>
        </div>
      </Card>

      {/* Food log */}
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink">Food Log</h2>
        <Button size="sm" onClick={() => setAdding(true)}>
          <Plus size={16} /> Add
        </Button>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line py-10 text-center text-soft">
          <UtensilsCrossed size={28} className="mx-auto mb-2 text-brand-400 opacity-70" />
          <p className="text-sm">Nothing logged yet.</p>
          <p className="text-xs text-faint">Tap “Add” to log a meal.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((e) => (
            <Card key={e.id} className="flex items-center justify-between py-3">
              <div className="min-w-0">
                <div className="font-semibold text-ink">
                  {e.name} {e.qty !== 1 && <span className="text-soft">×{e.qty}</span>}
                </div>
                <div className="text-xs text-soft">
                  {Math.round(e.protein * e.qty)}p · {Math.round(e.carbs * e.qty)}c · {Math.round(e.fat * e.qty)}f
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-ink">{Math.round(e.calories * e.qty)}</span>
                <button onClick={() => removeFood(key, e.id)} className="text-faint active:text-danger">
                  <Trash2 size={16} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="h-4" />

      <AddFoodSheet
        open={adding}
        onClose={() => setAdding(false)}
        onAdd={(item, qty) => {
          addFood(key, {
            name: item.name,
            qty,
            calories: item.calories,
            protein: item.protein,
            carbs: item.carbs,
            fat: item.fat,
          })
          setAdding(false)
        }}
      />
    </div>
  )
}

function MacroBar({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  const pct = Math.min(100, (value / goal) * 100)
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-medium text-soft">{label}</span>
        <span className="text-faint">
          {Math.round(value)}/{goal}g
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-card2">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

function AddFoodSheet({
  open,
  onClose,
  onAdd,
}: {
  open: boolean
  onClose: () => void
  onAdd: (item: FoodItem, qty: number) => void
}) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string>('all')
  const [selected, setSelected] = useState<FoodItem | null>(null)
  const [qty, setQty] = useState(1)
  const [custom, setCustom] = useState(false)
  const [cName, setCName] = useState('')
  const [cCal, setCCal] = useState('')
  const [cP, setCP] = useState('')
  const [cC, setCC] = useState('')
  const [cF, setCF] = useState('')

  const results = FOODS.filter((f) => {
    if (cat !== 'all' && f.category !== cat) return false
    if (q && !f.name.toLowerCase().includes(q.toLowerCase())) return false
    return true
  })

  const close = () => {
    setSelected(null); setQty(1); setCustom(false)
    setCName(''); setCCal(''); setCP(''); setCC(''); setCF('')
    onClose()
  }

  return (
    <Sheet open={open} onClose={close} title={selected ? 'Add Food' : custom ? 'Custom Food' : 'Add Food'} full>
      {selected ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-card2 p-4 text-center">
            <div className="text-lg font-bold text-ink">{selected.name}</div>
            <div className="text-sm text-soft">{selected.serving}</div>
            <div className="mt-2 text-2xl font-extrabold text-gradient">{Math.round(selected.calories * qty)} kcal</div>
            <div className="text-xs text-soft">
              {Math.round(selected.protein * qty)}p · {Math.round(selected.carbs * qty)}c · {Math.round(selected.fat * qty)}f
            </div>
          </div>
          <Field label={`Servings: ${qty}`}>
            <input type="range" min={0.5} max={5} step={0.5} value={qty} onChange={(e) => setQty(+e.target.value)} className="w-full accent-[#10b981]" />
          </Field>
          <div className="flex gap-3">
            <Button variant="secondary" full onClick={() => setSelected(null)}>
              Back
            </Button>
            <Button full onClick={() => onAdd(selected, qty)}>
              <Plus size={18} /> Add
            </Button>
          </div>
        </div>
      ) : custom ? (
        <div className="space-y-3">
          <Field label="Name"><input className={inputClass} value={cName} onChange={(e) => setCName(e.target.value)} placeholder="e.g. Homemade smoothie" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Calories"><input className={inputClass} type="number" inputMode="numeric" value={cCal} onChange={(e) => setCCal(e.target.value)} /></Field>
            <Field label="Protein (g)"><input className={inputClass} type="number" inputMode="numeric" value={cP} onChange={(e) => setCP(e.target.value)} /></Field>
            <Field label="Carbs (g)"><input className={inputClass} type="number" inputMode="numeric" value={cC} onChange={(e) => setCC(e.target.value)} /></Field>
            <Field label="Fat (g)"><input className={inputClass} type="number" inputMode="numeric" value={cF} onChange={(e) => setCF(e.target.value)} /></Field>
          </div>
          <div className="flex gap-3 pt-1">
            <Button variant="secondary" full onClick={() => setCustom(false)}>Back</Button>
            <Button
              full
              disabled={!cName.trim() || !cCal}
              onClick={() =>
                onAdd(
                  {
                    name: cName.trim(),
                    serving: 'custom',
                    calories: +cCal || 0,
                    protein: +cP || 0,
                    carbs: +cC || 0,
                    fat: +cF || 0,
                    category: 'Custom',
                  },
                  1,
                )
              }
            >
              <Plus size={18} /> Add
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="sticky top-0 -mx-5 mb-3 bg-card px-5 pb-2 pt-1">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
              <input className={inputClass + ' pl-10'} placeholder="Search foods…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5">
              <Chip active={cat === 'all'} onClick={() => setCat('all')}>All</Chip>
              {FOOD_CATEGORIES.map((c) => (
                <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>
              ))}
            </div>
          </div>

          <button
            onClick={() => setCustom(true)}
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-brand-500/50 py-3 text-sm font-semibold text-brand-400 active:scale-95"
          >
            <Plus size={16} /> Add custom food
          </button>

          <div className="space-y-2">
            {results.map((f) => (
              <button
                key={f.name}
                onClick={() => setSelected(f)}
                className="flex w-full items-center justify-between rounded-2xl border border-line bg-card2 p-3 text-left active:scale-[0.98]"
              >
                <div>
                  <div className="font-semibold text-ink">{f.name}</div>
                  <div className="text-xs text-soft">{f.serving} · {f.protein}p {f.carbs}c {f.fat}f</div>
                </div>
                <span className="font-bold text-ink">{f.calories}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </Sheet>
  )
}
