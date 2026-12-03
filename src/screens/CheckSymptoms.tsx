import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertOctagon, Check, RotateCcw, Send, Users } from 'lucide-react'
import { useApp } from '../store'
import { DETAIL_Q, OPEN_Q, RED_FLAGS, SCENARIOS, SLIDER_Q, buildUnsure, detectScenario, type ScenarioId, type SolaStep } from '../sola'
import { Disclaimer, EmergencyBanner, SeveritySlider, Stepper, Thinking, ChatBubble } from '../ui'
import { cn } from '../lib'

interface Msg {
  id: number
  role: 'sola' | 'user'
  text: string
  kind?: 'result' | 'emergency'
}

type Phase = 'complaint' | 'detail' | 'steps' | 'slider' | 'result' | 'thinking'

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

export function CheckSymptoms() {
  const navigate = useNavigate()
  const location = useLocation()
  const forSomeone = (location.state as { for?: string } | null)?.for === 'someone'
  const { setTriage, addCase } = useApp()
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [phase, setPhase] = useState<Phase>('complaint')
  const [steps, setSteps] = useState<SolaStep[]>([])
  const [stepIdx, setStepIdx] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])
  const [complaint, setComplaint] = useState('')
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [multiSel, setMultiSel] = useState<string[]>([])
  const [sliderVal, setSliderVal] = useState(5)
  const idRef = useRef(1)
  const timers = useRef<number[]>([])
  const complaintRef = useRef('')

  useEffect(() => {
    return () => timers.current.forEach((t) => window.clearTimeout(t))
  }, [])

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms))
  }

  function pushMsg(msg: Omit<Msg, 'id'>) {
    setMsgs((m) => [...m, { ...msg, id: idRef.current++ }])
  }

  function userSay(text: string) {
    pushMsg({ role: 'user', text })
  }

  function ask(nextPhase: Phase, text: string, kind?: Msg['kind'], delay = 900) {
    setPhase('thinking')
    later(() => {
      pushMsg({ role: 'sola', text, kind })
      setTyping(true)
      setPhase(nextPhase)
    }, delay)
  }

  function jumpEmergency() {
    navigate('/app/emergency', { state: { fromResult: true } })
  }

  useEffect(() => {
    setPhase('thinking')
    const t = window.setTimeout(() => {
      pushMsg({ role: 'sola', text: OPEN_Q })
      setTyping(true)
      setPhase('complaint')
    }, 500)
    timers.current.push(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function startScenario(sc: ScenarioId) {
    const s = SCENARIOS[sc]
    setSteps(s.steps)
    setStepIdx(0)
    ask('steps', s.steps[0].text)
  }

  function sendComplaint() {
    const text = input.trim()
    if (!text) return
    userSay(text)
    setInput('')
    complaintRef.current = text
    setComplaint(text)
    if (RED_FLAGS.test(text)) {
      jumpEmergency()
      return
    }
    const sc = detectScenario(text)
    if (sc === 'emergency') {
      jumpEmergency()
      return
    }
    if (sc === 'unclear') {
      ask('detail', DETAIL_Q)
      return
    }
    startScenario(sc)
  }

  function sendDetail() {
    const text = input.trim()
    if (!text) return
    userSay(text)
    setInput('')
    const combined = `${complaintRef.current} ${text}`
    if (RED_FLAGS.test(combined)) {
      jumpEmergency()
      return
    }
    const sc = detectScenario(combined)
    if (sc === 'emergency') {
      jumpEmergency()
      return
    }
    if (sc === 'unclear') {
      ask('slider', SLIDER_Q)
      return
    }
    startScenario(sc)
  }

  function answerStep(labels: string[]) {
    userSay(labels.join(', '))
    setAnswers((a) => [...a, ...labels])
    const step = steps[stepIdx]
    if (step.flag && labels.includes(step.flag)) {
      jumpEmergency()
      return
    }
    const nextIdx = stepIdx + 1
    if (nextIdx < steps.length) {
      setStepIdx(nextIdx)
      ask('steps', steps[nextIdx].text)
    } else {
      finishScenario()
    }
  }

  function finishScenario() {
    const s = SCENARIOS[detectScenario(complaintRef.current) as ScenarioId]
    later(() => {
      const result = s.result(complaintRef.current, answers)
      setTriage(result)
      addCase({ id: uid(), createdAt: Date.now(), level: result.level, complaint: result.complaint, headline: result.headline, reason: result.reason, answers: result.answers })
      pushMsg({ role: 'sola', text: 'Here is the care level for what you described.', kind: 'result' })
      setTyping(true)
      setPhase('result')
    }, 1200)
    setPhase('thinking')
  }

  function finishSlider() {
    const all = [...answers, `${sliderVal} of 10`]
    userSay(`${sliderVal} of 10`)
    later(() => {
      const result = buildUnsure(complaintRef.current, all)
      setTriage(result)
      addCase({ id: uid(), createdAt: Date.now(), level: result.level, complaint: result.complaint, headline: result.headline, reason: result.reason, answers: result.answers })
      pushMsg({ role: 'sola', text: 'Here is where things stand.', kind: 'result' })
      setTyping(true)
      setPhase('result')
    }, 1200)
    setPhase('thinking')
  }

  function startOver() {
    complaintRef.current = ''
    setComplaint('')
    setMsgs([])
    setAnswers([])
    setSteps([])
    setStepIdx(0)
    setMultiSel([])
    setTyping(false)
    setInput('')
    ask('complaint', OPEN_Q, undefined, 400)
  }

  const lastSolaId = [...msgs].reverse().find((m) => m.role === 'sola')?.id
  const busy = phase === 'thinking'
  const step = phase === 'complaint' ? 1 : phase === 'detail' ? 2 : phase === 'slider' ? 3 : phase === 'steps' ? 1 + stepIdx + 1 : steps.length + 1
  const total = steps.length ? 1 + steps.length : 3
  const showInput = phase === 'complaint' || phase === 'detail'
  const currentStep = steps[stepIdx]

  return (
    <div>
      {forSomeone && (
        <div className="mb-3">
          <span className="chip bg-indigo-100 text-indigo-900 font-medium cursor-default">
            <Users size={14} strokeWidth={1.75} />
            Checking for someone else
          </span>
        </div>
      )}
      <EmergencyBanner />
      <div className={cn('card p-5 md:p-6', !forSomeone && 'mt-4 md:mt-0')}>
        <Stepper step={step} total={total} caption={phase === 'result' ? 'Check complete' : `Question ${Math.min(step, total)} of ${total}`} />
        <div className="flex flex-col gap-3 mt-5 min-h-[40dvh]">
          {msgs.map((m) => {
            if (m.role === 'user') {
              return (
                <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>
                  <ChatBubble role="user">{m.text}</ChatBubble>
                </motion.div>
              )
            }
            const isLast = m.id === lastSolaId
            const typed = isLast && typing
            return (
              <div key={m.id}>
                <ChatBubble role="sola">{typed ? <TypeText text={m.text} onDone={() => setTyping(false)} /> : m.text}</ChatBubble>
                {!typed && m.kind === 'emergency' && (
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
                {!typed && m.kind === 'result' && (
                  <div className="rounded-card p-5 mt-3 ml-[42px] max-w-[560px] bg-indigo-50 anim-fade">
                    <p className="body">Open your care level to see what to do next.</p>
                    <button type="button" className="btn btn-primary w-full mt-4" onClick={() => navigate('/app/check/result')}>
                      See your care level
                    </button>
                  </div>
                )}
              </div>
            )
          })}
          {busy && (
            <div className="flex gap-2.5 items-start">
              <ChatBubble role="sola">
                <Thinking />
              </ChatBubble>
            </div>
          )}

          {phase === 'steps' && currentStep?.kind === 'choice' && !typing && (
            <div className="mt-1 ml-[42px] flex flex-col gap-3 max-w-[560px] anim-fade">
              <div className="flex flex-wrap gap-2">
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
                          setMultiSel([o])
                          answerStep([o])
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
              {currentStep.multi && multiSel.length > 0 && (
                <button type="button" className="btn btn-primary self-start" onClick={() => { answerStep(multiSel); setMultiSel([]) }}>
                  Continue
                </button>
              )}
            </div>
          )}

          {phase === 'slider' && !typing && (
            <div className="mt-1 ml-[42px] max-w-[560px] anim-fade">
              <div className="bg-surface rounded-card p-5">
                <SeveritySlider value={sliderVal} onChange={setSliderVal} />
                <button type="button" className="btn btn-primary w-full mt-4" onClick={finishSlider}>
                  Continue
                </button>
              </div>
            </div>
          )}

          {phase === 'result' && !typing && (
            <div className="mt-1 ml-[42px] anim-fade">
              <button type="button" className="btn btn-compact btn-ghost" onClick={startOver}>
                <RotateCcw size={16} strokeWidth={1.75} />
                Start over
              </button>
            </div>
          )}
        </div>

        {showInput && !typing && (
          <form
            className="mt-5 search-pill"
            onSubmit={(e) => {
              e.preventDefault()
              if (phase === 'complaint') sendComplaint()
              else sendDetail()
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
  )
}
