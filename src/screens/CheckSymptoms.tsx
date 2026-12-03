import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, AlertOctagon, RotateCcw, Send } from 'lucide-react'
import { useApp } from '../store'
import { analyze, daysLabel, emptyDraft, triageLevel, type TriageDraft } from '../sola'
import { DAY_OPTIONS, RED_TEXT, SYMPTOMS } from '../data'
import { Disclaimer, EmergencyBanner, SeveritySlider, SolaAvatar, Stepper, Thinking } from '../ui'
import { cn } from '../lib'

interface Msg {
  id: number
  role: 'sola' | 'user'
  text: string
  kind?: 'emergency' | 'result'
}

type Stage = 'boot' | 'thinking' | 'complaint' | 'symptoms' | 'days' | 'conditions' | 'severity' | 'computing' | 'emergency' | 'done'

const STAGE_STEP: Record<string, number> = {
  complaint: 1,
  symptoms: 2,
  days: 3,
  conditions: 4,
  severity: 5,
}

const CONDITION_OPTIONS = ['None', 'Diabetes', 'High blood pressure', 'Asthma']

function TypeText({ text, onDone }: { text: string; onDone: () => void }) {
  const [n, setN] = useState(0)
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  useEffect(() => {
    const iv = window.setInterval(() => {
      setN((v) => {
        if (v >= text.length) {
          window.clearInterval(iv)
          doneRef.current()
          return v
        }
        return v + 2
      })
    }, 50)
    return () => window.clearInterval(iv)
  }, [text])
  return <>{text.slice(0, n)}</>
}

const uid = () => Math.random().toString(36).slice(2, 10)

export function CheckSymptoms() {
  const navigate = useNavigate()
  const { setTriage, addCase } = useApp()
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [draft, setDraft] = useState<TriageDraft>(emptyDraft)
  const [stage, setStage] = useState<Stage>('boot')
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const draftRef = useRef(draft)
  const idRef = useRef(1)
  const timers = useRef<number[]>([])

  useEffect(() => {
    return () => timers.current.forEach((t) => window.clearTimeout(t))
  }, [])

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms))
  }

  function updateDraft(patch: Partial<TriageDraft>) {
    draftRef.current = { ...draftRef.current, ...patch }
    setDraft(draftRef.current)
  }

  function ask(nextStage: Stage, text: string, delay = 900) {
    setStage('thinking')
    later(() => {
      setMsgs((m) => [...m, { id: idRef.current++, role: 'sola', text }])
      setTyping(true)
      setStage(nextStage)
    }, delay)
  }

  function goEmergency() {
    setStage('thinking')
    later(() => {
      setMsgs((m) => [...m, { id: idRef.current++, role: 'sola', text: 'This needs emergency care now.', kind: 'emergency' }])
      setTyping(true)
      setStage('emergency')
    }, 700)
  }

  useEffect(() => {
    ask('complaint', 'What has been bothering you? Describe what you feel.', 500)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function sendComplaint() {
    const text = input.trim()
    if (!text) return
    setMsgs((m) => [...m, { id: idRef.current++, role: 'user', text }])
    setInput('')
    const matched = SYMPTOMS.filter((s) => {
      const key = s.label.split(',')[0].split(' ').slice(0, 2).join(' ').toLowerCase()
      return key.length > 3 && text.toLowerCase().includes(key)
    }).map((s) => s.id)
    updateDraft({ complaint: text, symptoms: matched })
    if (RED_TEXT.test(text)) {
      goEmergency()
      return
    }
    ask('symptoms', 'Pick every symptom that fits.')
  }

  function toggleSymptom(id: string) {
    const symptoms = draft.symptoms.includes(id) ? draft.symptoms.filter((x) => x !== id) : [...draft.symptoms, id]
    updateDraft({ symptoms })
  }

  function finishSymptoms() {
    const symptoms = draftRef.current.symptoms
    if (symptoms.some((id) => SYMPTOMS.find((s) => s.id === id)?.red)) {
      goEmergency()
      return
    }
    ask('days', 'How many days has this been going on?')
  }

  function chooseDays(id: string) {
    updateDraft({ daysId: id })
    ask('conditions', 'Do you manage any of these?')
  }

  function chooseConditions(label: string) {
    updateDraft({ conditions: label })
    ask('severity', 'How strong does it feel right now? Slide from 1 to 10.')
  }

  function finishSeverity(value: number) {
    updateDraft({ severity: value })
    const nd = { ...draftRef.current, severity: value }
    if (triageLevel(nd) === 'emergency') {
      goEmergency()
      return
    }
    setStage('computing')
    later(() => {
      const t = analyze(nd)
      setTriage(t)
      addCase({ id: uid(), createdAt: Date.now(), level: t.level, complaint: nd.complaint, headline: t.headline, reason: t.reason, answers: t.answers })
      setMsgs((m) => [...m, { id: idRef.current++, role: 'sola', text: 'Here is the care level for what you described.', kind: 'result' }])
      setTyping(true)
      setStage('done')
    }, 1400)
  }

  function startOver() {
    draftRef.current = emptyDraft
    setDraft(emptyDraft)
    setMsgs([])
    setTyping(false)
    setInput('')
    ask('complaint', 'What has been bothering you? Describe what you feel.', 400)
  }

  const lastSolaId = [...msgs].reverse().find((m) => m.role === 'sola')?.id
  const step = STAGE_STEP[stage] ?? (stage === 'done' ? 5 : 1)
  const showInput = stage === 'complaint' && !typing

  return (
    <div className="grid md:grid-cols-[1fr_320px] gap-6 items-start">
      <div>
        <EmergencyBanner />
        <div className="card p-5 md:p-6 mt-4 md:mt-0">
          <Stepper step={step} total={5} caption={stage === 'done' || stage === 'emergency' ? 'Check complete' : `Question ${step} of 5`} />
          <div className="flex flex-col gap-3 mt-5 min-h-[40dvh]">
            {msgs.map((m) => {
              if (m.role === 'user') {
                return (
                  <div key={m.id} className="self-end bg-indigo-600 text-white body px-4 py-3 rounded-[20px] rounded-br-md max-w-[85%] md:max-w-[560px]">
                    {m.text}
                  </div>
                )
              }
              const isLast = m.id === lastSolaId
              const typed = isLast && typing
              if (m.kind === 'emergency') {
                return (
                  <div key={m.id} className="w-full">
                    <div className="flex gap-2.5 items-start">
                      <SolaAvatar />
                      <div className="bg-surface-soft body px-4 py-3 rounded-[20px] rounded-bl-md max-w-[85%] md:max-w-[560px]">
                        <TypeText text={m.text} onDone={() => setTyping(false)} />
                      </div>
                    </div>
                    {!typed && (
                      <div className="rounded-card bg-danger-tint p-5 mt-3 ml-[42px] max-w-[560px] anim-fade">
                        <div className="flex items-center gap-3">
                          <span className="w-11 h-11 rounded-full bg-danger grid place-items-center text-white flex-none">
                            <AlertOctagon size={20} strokeWidth={1.75} />
                          </span>
                          <p className="h3">Emergency</p>
                        </div>
                        <p className="body text-ink-600 mt-3">Call 112 or go to the nearest emergency unit.</p>
                        <button type="button" className="btn w-full mt-4 text-white bg-danger hover:bg-danger-ink" onClick={() => navigate('/app/emergency')}>
                          Emergency help
                        </button>
                      </div>
                    )}
                  </div>
                )
              }
              if (m.kind === 'result') {
                return (
                  <div key={m.id} className="w-full">
                    <div className="flex gap-2.5 items-start">
                      <SolaAvatar />
                      <div className="bg-surface-soft body px-4 py-3 rounded-[20px] rounded-bl-md max-w-[85%] md:max-w-[560px]">
                        <TypeText text={m.text} onDone={() => setTyping(false)} />
                      </div>
                    </div>
                    {!typed && (
                      <div className="rounded-card p-5 mt-3 ml-[42px] max-w-[560px] bg-indigo-50 anim-fade">
                        <p className="body">Your answers point to one of four care levels.</p>
                        <button type="button" className="btn btn-primary w-full mt-4" onClick={() => navigate('/app/check/result')}>
                          See your care level
                        </button>
                      </div>
                    )}
                  </div>
                )
              }
              return (
                <div key={m.id} className="flex gap-2.5 items-start">
                  <SolaAvatar />
                  <div className="bg-surface-soft body px-4 py-3 rounded-[20px] rounded-bl-md max-w-[85%] md:max-w-[560px]">
                    {typed ? <TypeText text={m.text} onDone={() => setTyping(false)} /> : m.text}
                  </div>
                </div>
              )
            })}
            {stage === 'thinking' && (
              <div className="flex gap-2.5 items-start">
                <SolaAvatar />
                <Thinking />
              </div>
            )}

            {stage === 'symptoms' && !typing && (
              <div className="mt-1 ml-[42px] flex flex-col gap-3 max-w-[560px] anim-fade">
                <div className="flex flex-wrap gap-2">
                  {SYMPTOMS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSymptom(s.id)}
                      aria-pressed={draft.symptoms.includes(s.id)}
                      className={cn('chip', draft.symptoms.includes(s.id) && 'chip-selected')}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-primary self-start" onClick={finishSymptoms}>
                  Continue
                </button>
              </div>
            )}

            {stage === 'days' && !typing && (
              <div className="mt-1 ml-[42px] flex flex-wrap gap-2 max-w-[560px] anim-fade">
                {DAY_OPTIONS.map((d) => (
                  <button key={d.id} type="button" className="chip" onClick={() => chooseDays(d.id)}>
                    {d.label}
                  </button>
                ))}
              </div>
            )}

            {stage === 'conditions' && !typing && (
              <div className="mt-1 ml-[42px] flex flex-wrap gap-2 max-w-[560px] anim-fade">
                {CONDITION_OPTIONS.map((c) => (
                  <button key={c} type="button" className="chip" onClick={() => chooseConditions(c)}>
                    {c}
                  </button>
                ))}
              </div>
            )}

            {stage === 'severity' && !typing && (
              <div className="mt-1 ml-[42px] max-w-[560px] anim-fade">
                <div className="bg-surface rounded-card p-5">
                  <SeveritySlider value={draft.severity} onChange={(v) => updateDraft({ severity: v })} />
                  <button type="button" className="btn btn-primary w-full mt-4" onClick={() => finishSeverity(draftRef.current.severity)}>
                    Continue
                  </button>
                </div>
              </div>
            )}

            {(stage === 'done' || stage === 'emergency') && !typing && (
              <div className="mt-1 ml-[42px] anim-fade">
                <button type="button" className="btn btn-compact btn-ghost" onClick={startOver}>
                  <RotateCcw size={16} strokeWidth={1.75} />
                  Start over
                </button>
              </div>
            )}
          </div>

          {showInput && (
            <form
              className="mt-5 search-pill"
              onSubmit={(e) => {
                e.preventDefault()
                sendComplaint()
              }}
            >
              <input
                aria-label="Describe what you feel"
                placeholder="Describe what you feel"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button type="submit" className="w-11 h-11 rounded-full bg-indigo-600 text-white grid place-items-center flex-none hover:bg-indigo-700 transition-colors" aria-label="Send">
                <Send size={18} strokeWidth={1.75} />
              </button>
            </form>
          )}
        </div>
        <Disclaimer className="mt-4" />
      </div>

      <aside className="hidden md:block card p-6 sticky top-24">
        <h3 className="h3">Your answers</h3>
        <div className="flex flex-col gap-4 mt-4">
          <AnswerRow label="Complaint" value={draft.complaint || 'Not yet'} />
          <AnswerRow label="Symptoms" value={draft.symptoms.map((id) => SYMPTOMS.find((s) => s.id === id)?.label).filter(Boolean).join(', ') || 'Not yet'} />
          <AnswerRow label="Days" value={daysLabel(draft.daysId) || 'Not yet'} />
          <AnswerRow label="Condition" value={draft.conditions || 'Not yet'} />
          <AnswerRow label="Severity" value={`${draft.severity} of 10`} />
        </div>
      </aside>
    </div>
  )
}

function AnswerRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="caption text-ink-500">{label}</p>
      <p className="body mt-0.5">{value}</p>
    </div>
  )
}
