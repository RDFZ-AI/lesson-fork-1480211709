interface Entry { id: string; src: string; q: string; o: string[]; a: number; pick: number }

export function WrongAnswers() {
  let entries: Entry[] = []
  try {
    const stored = JSON.parse(localStorage.getItem('hlm_wrong') || '[]')
    if (Array.isArray(stored)) entries = stored.filter(e => e && typeof e.q === 'string' && Array.isArray(e.o))
  } catch { /* 保留原始记录。 */ }
  return <section className="mx-auto max-w-xl space-y-4 px-5 py-8">
    <h1 className="text-center text-2xl">错题本</h1>
    {entries.length === 0 && <p>还没有错题记录。</p>}
    {entries.map(e => <details key={e.id} className="border-b border-ink/20 pb-3">
      <summary>{e.src} · {e.q}</summary>
      <p>当时所选 {e.o[e.pick]}</p><p>正确答案 {e.o[e.a]}</p>
    </details>)}
  </section>
}
