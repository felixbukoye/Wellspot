import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Send, Sparkles } from 'lucide-react'
import { useApp } from '../store'
import {
  DETAIL_Q,
  SCENARIOS,
  SLIDER_Q,
  buildUnsure,
  chipFor,
  complaintChips,
  detectScenario,
  durationChip,
  isRedFlag,
  type Intake,
  type ScenarioId,
  type SolaStep,
} from '../sola'
import { ChatBubble, SeveritySlider, Stepper, Thinking } from '../ui'
import { CheckLayout } from './CheckLayout'
import { cn } from '../lib'

interface Msg {
  id: number
  role: 'sola' | 'user'
  text: string
  kind?: 'question' | 'answer' | 'unsure'
}

type Phase = 'thinking' | 'answering' | 'switching' | 'unsure' | 'result'

const THINK_MS = 1200
const uid = () => Math.random().toString(36).slice(2, 10)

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

export function CheckChat() {
  const navigate = useNavigate()
  const { intake, setTriage, addCase, prefs } = useApp()
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [phase, setPhase] = useState<Phase>('thinking')
  const [queue, setQueue] = useState<SolaStep[]>([])
  const [stepIdx, setStepIdx] = useState(0)
  const [qNum, setQNum] = useState(2)
  const [chips, setChips] = useState<string[]>([])
  const [multiSel, setMultiSel] = useState<string[]>([])
  const [sliderVal, setSliderVal] = useState(5)
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState('')
  const [scenario, setScenario] = useState<ScenarioId | 'detail' | null>(null)
  const [boot, setBoot] = useState<{ step: SolaStep } | null>(null)
  const idRef = useRef(1)
  const timers = useRef<number[]>([])
  const startedRef = useRef(false)
  const lockRef = useRef(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    return () => timers.current.forEach((t) => window.clearTimeout(t))
  }, [])

  /* Reveal the pending question after a thinking pause. StrictMode unmount and remount
     re-runs this effect from the persisted boot state, so the question always arrives. */
  useEffect(() => {
    if (!boot) return
    const t = window.setTimeout(() => {
      pushMsg({ role: 'sola', text: boot.step.text, kind: 'question' })
      setTyping(true)
      setPhase('answering')
      lockRef.current = false
      setBoot(null)
    }, THINK_MS)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boot])

  /* Keep the newest message and the answer controls in view */
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs.length, phase, typing])

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms))
  }

  function pushMsg(msg: Omit<Msg, 'id'>) {
    setMsgs((m) => [...m, { ...msg, id: idRef.current++ }])
  }

  function askStep(step: SolaStep, num: number) {
    void num
    setPhase('thinking')
    lockRef.current = true
    setBoot({ step })
  }

  function fitSteps(steps: SolaStep[], fromNum: number) {
    const room = 5 - fromNum + 1
    if (steps.length <= room) return steps
    return [...steps.slice(0, room - 1), steps[steps.length - 1]]
  }

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    if (!intake.text.trim()) {
      navigate('/app/check/describe', { replace: true })
      return
    }
    if (isRedFlag(intake.text)) {
      navigate('/app/emergency', { replace: true })
      return
    }
    const det = detectScenario(intake)
    if (det === 'emergency') {
      navigate('/app/emergency', { replace: true })
      return
    }
    setChips(complaintChips(intake))
    if (det !== 'unclear') {
      setScenario(det)
      setQueue(SCENARIOS[det].steps)
      askStep(SCENARIOS[det].steps[0], 2)
    } else {
      setScenario('detail')
      askStep({ id: 'detail', text: DETAIL_Q, kind: 'choice' }, 2)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function answerChip(step: SolaStep, choices: string[]) {
    if (lockRef.current) return
    lockRef.current = true
    pushMsg({ role: 'user', text: choices.join(', '), kind: 'answer' })
    setMultiSel([])
    if (step.flag && choices.includes(step.flag)) {
      navigate('/app/emergency', { replace: true })
      return
    }
    const newChips = choices.map((c) => chipFor(step.id, c, intake)).filter(Boolean) as string[]
    setChips((c) => [...c, ...newChips].slice(0, 5))
    advance(step)
  }

  function answerText(step: SolaStep | null, raw: string) {
    const text = raw.trim()
    if (!text || lockRef.current) return
    lockRef.current = true
    pushMsg({ role: 'user', text, kind: 'answer' })
    setInput('')
    if (isRedFlag(text)) {
      navigate('/app/emergency', { replace: true })
      return
    }
    if (step && step.id === 'detail') {
      const combined: Intake = { ...intake, text: `${intake.text} ${text}` }
      const det = detectScenario(combined)
      if (det === 'emergency') {
        navigate('/app/emergency', { replace: true })
        return
      }
      const num = qNum + 1
      setQNum(num)
      setChips((c) => [...c, ...complaintChips(combined)].slice(0, 5))
      if (det !== 'unclear') {
        setScenario(det)
        const run = fitSteps(SCENARIOS[det].steps, num)
        setQueue(run)
        setStepIdx(0)
        askStep(run[0], num)
      } else {
        const sev: SolaStep = { id: 'severity', text: SLIDER_Q, kind: 'slider' }
        setQueue([sev])
        setStepIdx(0)
        setScenario('detail')
        askStep(sev, num)
      }
      return
    }
    if (step) {
      setChips((c) => [...c, text.slice(0, 40)].slice(0, 5))
      advance(step)
    }
  }

  function advance(step: SolaStep) {
    const nextNum = Math.min(qNum + 1, 5)
    const nextIdx = stepIdx + 1
    setQNum(nextNum)
    if (nextIdx < queue.length && nextNum <= 5) {
      setStepIdx(nextIdx)
      askStep(queue[nextIdx], nextNum)
    } else {
      finish()
    }
  }

  function finish() {
    setPhase('thinking')
    later(() => {
      /* Still unclear after the detail follow up: show the unsure card in chat */
      if (scenario === 'detail' || !scenario) {
        showUnsure()
        return
      }
      const result = SCENARIOS[scenario].result(intake, chips)
      setTriage(result)
      if (prefs.saveHistory) {
        addCase({
          id: uid(),
          createdAt: Date.now(),
          level: result.level,
          complaint: result.complaint || intake.text,
          headline: result.headline,
          reason: result.reason,
          answers: result.answers,
        })
      }
      navigate('/app/check/result')
    }, THINK_MS)
  }

  function showUnsure() {
    const result = buildUnsure(intake)
    setTriage(result)
    if (prefs.saveHistory) {
      addCase({
        id: uid(),
        createdAt: Date.now(),
        level: result.level,
        complaint: intake.text,
        headline: result.headline,
        reason: result.reason,
        answers: result.answers,
      })
    }
    setPhase('unsure')
  }

  const currentStep = queue[stepIdx]
  const lastSolaId = [...msgs].reverse().find((m) => m.role === 'sola')?.id
  const showInput = phase === 'answering'
  const stepperStep = Math.min(qNum, 5)

  return (
    <CheckLayout back={() => navigate('/app/check/describe')} footerDisclaimer={false}>
      <div className="mt-2 flex items-center gap-3">
        <div className="flex-1">
          <Stepper step={stepperStep} total={5} caption={`Question ${stepperStep} of 5`} />
        </div>
        <button type="button" onClick={() => navigate('/app/check/describe')} className="btn btn-compact btn-ghost">
          Edit answers
        </button>
      </div>

      <div className="flex flex-col h-[calc(100dvh-320px)] min-h-[440px] mt-4">
        <div ref={scrollRef} className="flex-1 overflow-y-auto flex flex-col gap-3 pr-1">
          {msgs.map((m) => {
            if (m.role === 'user') {
              return (
                <div key={m.id} className="self-end bg-indigo-600 text-white body px-4 py-3 rounded-[20px] rounded-br-md max-w-[85%]">
                  {m.text}
                </div>
              )
            }
            const isLast = m.id === lastSolaId
            const typed = isLast && typing
            if (m.kind === 'unsure') {
              return (
                <div key={m.id} className="flex gap-2.5 items-start">
                  <UnsureAvatar />
                  <div className="bg-surface-soft rounded-[20px] rounded-bl-md p-4 max-w-[85%] anim-fade">
                    <p className="body flex items-start gap-2">
                      <Sparkles size={16} strokeWidth={1.75} className="text-indigo-600 flex-none mt-1" />
                      I’m not sure, so I’ll take the careful route. Speaking to a clinician is best.
                    </p>
                    <button type="button" className="btn btn-primary mt-4" onClick={() => navigate('/app/care')}>
                      Find care
                    </button>
                  </div>
                </div>
              )
            }
            return (
              <div key={m.id} className="flex gap-2.5 items-start">
                <ChatBubble role="sola" maxWidth="max-w-[85%]">
                  {typed ? <TypeText text={m.text} onDone={() => setTyping(false)} /> : m.text}
                </ChatBubble>
              </div>
            )
          })}
          {phase === 'thinking' && (
            <div className="flex gap-2.5 items-start">
              <ChatBubble role="sola" maxWidth="max-w-[85%]">
                <Thinking />
              </ChatBubble>
            </div>
          )}

          {phase === 'answering' && currentStep && !typing && (
            <div className="ml-[42px] flex flex-col gap-3 anim-fade">
              {currentStep.kind === 'choice' && (
                <div className="flex flex-wrap gap-2 max-w-[560px]">
                  {currentStep.options!.map((o) => {
                    const sel = multiSel.includes(o)
                    return (
                      <button
                        key={o}
                        type="button"
                        onClick={() => {
                          if (currentStep.multi) {
                            setMultiSel((s) => (s.includes(o) ? s.filter((x) => x !== o) : [...s, o]))
                          } else {
                            answerChip(currentStep, [o])
                          }
                        }}
                        aria-pressed={sel}
                        className={cn('chip', sel && 'chip-selected')}
                      >
                        {sel && currentStep.multi && <Check size={16} strokeWidth={2} className="flex-none" />}
                        {o}
                      </button>
                    )
                  })}
                </div>
              )}
              {currentStep.kind === 'choice' && currentStep.multi && multiSel.length > 0 && (
                <button type="button" className="btn btn-primary self-start" onClick={() => answerChip(currentStep, multiSel)}>
                  Continue
                </button>
              )}
              {currentStep.kind === 'slider' && (
                <div className="bg-surface-soft rounded-card p-5 max-w-[420px]">
                  <SeveritySlider value={sliderVal} onChange={setSliderVal} />
                  <button type="button" className="btn btn-primary w-full mt-4" onClick={() => answerChip(currentStep, [`${sliderVal} of 10`])}>
                    Confirm
                  </button>
                </div>
              )}
            </div>
          )}

          {phase === 'unsure' && (
            <div className="ml-[42px] anim-fade">
              <div className="bg-surface-soft rounded-card p-4 max-w-[420px]">
                <p className="body flex items-start gap-2">
                  <Sparkles size={16} strokeWidth={1.75} className="text-indigo-600 flex-none mt-1" />
                  I’m not sure, so I’ll take the careful route. Speaking to a clinician is best.
                </p>
                <button type="button" className="btn btn-primary mt-4" onClick={() => navigate('/app/care')}>
                  Find care
                </button>
              </div>
            </div>
          )}
        </div>

        {showInput && (
          <form
            className="sticky bottom-0 bg-surface pt-3"
            onSubmit={(e) => {
              e.preventDefault()
              answerText(currentStep ?? null, input)
            }}
          >
            <div className="search-pill">
              <input
                aria-label="Type your answer"
                placeholder="Type your answer"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button type="submit" className="w-11 h-11 rounded-full bg-indigo-600 text-white grid place-items-center flex-none hover:bg-indigo-700 transition-colors" aria-label="Send">
                <Send size={18} strokeWidth={1.75} />
              </button>
            </div>
          </form>
        )}
      </div>
    </CheckLayout>
  )
}

function UnsureAvatar() {
  return (
    <span className="w-8 h-8 rounded-full bg-indigo-600 grid place-items-center text-white flex-none" aria-hidden>
      <Sparkles size={16} strokeWidth={1.75} />
    </span>
  )
}

/* keep durationChip referenced for future intake chip builds */
void durationChip
