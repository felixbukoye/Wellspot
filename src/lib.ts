const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function pad2(n: number) {
  return n < 10 ? '0' + n : '' + n
}

export function isoDate(d: Date) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function parseISO(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(d: Date, n: number) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

export function todayISO() {
  return isoDate(new Date())
}

export function fmtDate(iso: string) {
  const t = new Date()
  if (iso === isoDate(t)) return 'Today'
  if (iso === isoDate(addDays(t, 1))) return 'Tomorrow'
  const d = parseISO(iso)
  return `${WD[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`
}

export function fmtWeekday(iso: string) {
  const t = new Date()
  if (iso === isoDate(t)) return 'Today'
  if (iso === isoDate(addDays(t, 1))) return 'Tomorrow'
  return WD[parseISO(iso).getDay()]
}

export function fmtDayNum(iso: string) {
  return String(parseISO(iso).getDate())
}

export function fmtMonth(iso: string) {
  return MON[parseISO(iso).getMonth()]
}

export function fmtPrice(n: number) {
  return '₦' + n.toLocaleString('en-NG')
}

export function fmtTime12(h: number, m: number) {
  const h12 = h % 12 === 0 ? 12 : h % 12
  const ap = h < 12 ? 'am' : 'pm'
  return `${h12}:${pad2(m)} ${ap}`
}

export const SLOT_TIMES: string[] = (() => {
  const out: string[] = []
  for (let h = 9; h <= 16; h++) {
    for (const m of [0, 30]) out.push(fmtTime12(h, m))
  }
  return out
})()

export function slotToMin(t: string) {
  const [hm, ap] = t.split(' ')
  const [h, m] = hm.split(':').map(Number)
  let hh = h % 12
  if (ap === 'pm') hh += 12
  return hh * 60 + m
}

export function hash(s: string) {
  let h = 7
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

export function slotPast(iso: string, time: string) {
  const now = new Date()
  if (iso !== isoDate(now)) return false
  return slotToMin(time) <= now.getHours() * 60 + now.getMinutes() + 45
}

export function slotTaken(clinicId: string, iso: string, time: string) {
  const tomorrow = isoDate(addDays(new Date(), 1))
  if (clinicId === 'lekki-family' && iso === todayISO()) return slotToMin(time) < slotToMin('4:30 pm')
  if (clinicId === 'yaba-care' && iso === todayISO()) return true
  if (clinicId === 'yaba-care' && iso === tomorrow && time === '9:00 am') return false
  return hash(`${clinicId}|${iso}|${time}`) % 10 < 3
}

export function nextFreeSlot(clinicId: string) {
  if (clinicId === 'lekki-family') return { date: todayISO(), time: '4:30 pm' }
  if (clinicId === 'yaba-care') return { date: isoDate(addDays(new Date(), 1)), time: '9:00 am' }
  const now = new Date()
  for (let day = 0; day < 7; day++) {
    const iso = isoDate(addDays(now, day))
    for (const t of SLOT_TIMES) {
      if (slotPast(iso, t)) continue
      if (slotTaken(clinicId, iso, t)) continue
      return { date: iso, time: t }
    }
  }
  return { date: isoDate(addDays(now, 1)), time: '9:00 am' }
}

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}
