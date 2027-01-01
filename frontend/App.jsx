import { useEffect, useState } from 'react'
const API = import.meta.env.VITE_API_URL || 'https://briefready-x9cl.onrender.com'
const SAMPLES = [
  'I need a modern website for my restaurant. It should have a home page, menu page and online table booking. I need it completed as soon as possible. I will provide the images.',
  'Can you make a simple app for my gym so members can see class timings? Budget is 20,000 rupees.',
  'We want a portfolio site with a gallery and contact form, live before 15 March.',
]
const AREAS = ['Pages','Features','Content','Design','Deadline','Budget','Hosting','Definition of done']
const COLORS = { Confirmed:'#2e6b30', Unclear:'#8a5a00', Missing:'#a32d2d', Unverified:'#555' }

const mask = t => t
  .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]')
  .replace(/\+?\d[\d ()-]{8,}\d/g, m => m.replace(/\D/g, '').length >= 10 ? '[phone]' : m)

const makeBrief = points => AREAS.map(a => {
  const of = s => points.filter(p => p.area === a && p.status === s).map(p => p.text).join('; ')
  return `${a}: ${of('Confirmed') || 'To be confirmed'}`
}).join('\n')

function load() {
  try { return JSON.parse(localStorage.getItem('briefready')) || {} } catch { return {} }
}

async function post(path, body) {
  const res = await fetch(API + path, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) })
  const data = await res.json()
  if (!res.ok) throw new Error(typeof data.detail === 'string' ? data.detail : 'Enter between 10 and 4000 characters.')
  return data
}

function Highlighted({ text, quotes }) {
  const found = quotes.filter(Boolean).map(q => q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (!found.length) return text
  return text.split(new RegExp(`(${found.join('|')})`, 'gi')).map((s, i) => i % 2 ? <mark key={i}>{s}</mark> : s)
}

export default function App() {
  const [s, setS] = useState(load)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [reply, setReply] = useState('')
  const [updates, setUpdates] = useState([])
  const set = patch => setS(old => ({ ...old, ...patch }))
  useEffect(() => { try { localStorage.setItem('briefready', JSON.stringify(s)) } catch {} }, [s])

  const message = s.message || ''
  const safe = mask(message)
  const points = s.points || []
  const open = points.filter(p => p.status !== 'Confirmed')

  async function run(job) {
    setBusy(true); setError('')
    try { await job() } catch (e) { setError(e.message === 'Failed to fetch' ? 'Cannot reach the server. It may be waking up, so try again in a minute.' : e.message) }
    setBusy(false)
  }

  const analyse = () => run(async () => {
    const d = await post('/api/analyse', { message: safe })
    setUpdates([])
    set({ ...d, sent: safe, brief: makeBrief(d.points), questions: d.questions.join('\n'),
      checklist: d.points.filter(p => p.status === 'Confirmed').map(p => `[ ] ${p.text}`).join('\n') })
  })

  const merge = () => run(async () => {
    const d = await post('/api/merge-reply', { reply: mask(reply), open_points: open })
    setUpdates(d.updates.map(u => ({ ...u, point: open[u.index] })))
    if (!d.updates.length) setError('The reply does not clearly answer any open point.')
  })

  function accept(u) {
    const line = new RegExp(`^${u.point.area}: To be confirmed$`, 'm')
    const added = `${u.point.area}: ${u.text}`
    set({
      points: points.map(p => p === u.point ? { ...p, status:'Confirmed', text:u.text, quote:u.quote } : p),
      brief: line.test(s.brief) ? s.brief.replace(line, () => added) : `${s.brief}\n${added}`,
      checklist: `${s.checklist}\n[ ] ${u.text}`.trim(),
    })
    setUpdates(list => list.filter(x => x !== u))
  }

  const editor = (title, key, rows) => <section>
    <h2>{title}</h2>
    <textarea aria-label={title} rows={rows} value={s[key] || ''} onChange={e => set({ [key]: e.target.value })} />
    <button onClick={() => navigator.clipboard.writeText(s[key]).catch(() => setError('Copy failed. Select the text and copy it.'))}>Copy {title.toLowerCase()}</button>
  </section>

  return <main className="max-w-5xl mx-auto p-5">
    <h1 className="text-4xl font-bold">BriefReady</h1>
    <p className="mb-4">Paste a client’s request. See what is confirmed and what to ask. Use sample or anonymised text only.</p>
    <div className="flex gap-2 mb-2 flex-wrap">{SAMPLES.map((t, i) => <button key={i} onClick={() => set({ message:t })}>Sample {i + 1}</button>)}</div>
    <textarea aria-label="Client message" rows="5" maxLength="4000" value={message} onChange={e => set({ message:e.target.value })} placeholder="Paste the client message here" />
    {safe !== message && <p className="text-sm my-2">This will be sent: {safe}</p>}
    <div className="flex gap-2 mt-2">
      <button disabled={busy || message.trim().length < 10} onClick={analyse}>{busy ? 'Working…' : 'Analyse request'}</button>
      <button onClick={() => { setS({}); setReply(''); setUpdates([]) }}>Clear all</button>
    </div>
    <p role="alert" className="text-red-700 my-2">{error}</p>

    {points.length > 0 && <>
      <div className="grid md:grid-cols-2 gap-6">
        <section><h2>Original message</h2><p className="whitespace-pre-wrap"><Highlighted text={s.sent} quotes={points.filter(p => p.status !== 'Unverified').map(p => p.quote)} /></p></section>
        <section><h2>Coverage map</h2>{points.map((p, i) => <div key={i} className="border-l-4 pl-3 mb-3" style={{ borderColor:COLORS[p.status] }}>
          <b style={{ color:COLORS[p.status] }}>{p.status}</b> · {p.area}<div>{p.text}</div>
          {p.quote && <q className="text-sm italic">{p.quote}</q>}
        </div>)}</section>
      </div>
      {editor('Brief', 'brief', 10)}
      {editor('Checklist', 'checklist', 6)}
      {editor('Client questions', 'questions', 7)}
      <h2>Suggestions (not part of the brief)</h2>
      <ul className="list-disc pl-5">{[...(s.extras || []), ...(s.risks || [])].map((x, i) => <li key={i}>{x}</li>)}</ul>
      <h2>Reply merge</h2>
      <textarea aria-label="Client reply" rows="3" maxLength="4000" value={reply} onChange={e => setReply(e.target.value)} placeholder="Paste the client’s reply" />
      <button disabled={busy || reply.trim().length < 2 || !open.length} onClick={merge}>Suggest updates</button>
      {updates.map((u, i) => <div key={i} className="my-3">
        <b>{u.point.area}:</b> {u.text} <q className="italic">{u.quote}</q>
        <div className="flex gap-2 mt-1"><button onClick={() => accept(u)}>Accept</button><button onClick={() => setUpdates(l => l.filter(x => x !== u))}>Reject</button></div>
      </div>)}
    </>}
  </main>
}
