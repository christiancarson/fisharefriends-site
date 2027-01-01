{
const roster = async f => {
  const r = await fetch(`${f.dataset.signup}?trip=${encodeURIComponent(f.dataset.trip)}&key=${encodeURIComponent(f.dataset.key || '')}`)
  if (!r.ok) throw new Error(r.status)
  const names = await r.json()
  f.closest('.post').querySelector('.spots').textContent = `${names.length} of ${f.dataset.spots} taken${names.length ? ': ' + names.join(', ') : ''}`
  const full = names.length >= Number(f.dataset.spots)
  f.querySelector('button').disabled = full
  if (full) f.querySelector('.note').replaceChildren(f.querySelector('template').content.cloneNode(true))
  return names
}
const load = () => document.querySelectorAll('.signup[data-signup]:not([data-signup=""])').forEach(f => roster(f).catch(() => {}))
load()
document.addEventListener('page', load)
document.addEventListener('submit', async e => {
  if (!e.target.matches('.signup')) return
  e.preventDefault()
  const f = e.target
  const d = new FormData(f)
  const name = d.get('name').trim()
  const gear = d.get('gear') ? `yes, waders ${d.get('waders')}` : 'no'
  const note = f.querySelector('.note')
  const send = f.querySelector('button')
  const byMail = () => {
    const to = f.dataset.to.replace(' (at) ', '@')
    note.textContent = `please email ${to} for inquiries`
    location.href = `mailto:${to}`
  }
  if (!f.dataset.signup) return byMail()
  note.textContent = ''
  send.disabled = true
  try {
    const r = await fetch(f.dataset.signup, { method: 'POST', body: JSON.stringify({ trip: f.dataset.trip, kind: f.dataset.kind, name, action: 'in', gear, key: f.dataset.key || '' }) })
    if (!r.ok) throw new Error(r.status)
    const names = await roster(f)
    note.textContent = names.includes(name) ? f.dataset.done : 'trip full'
  } catch {
    send.disabled = false
    byMail()
  }
})
}
