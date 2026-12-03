import { useEffect, useState } from 'react'
import { PANCI_PAGES as pages } from '@/data/panci'

function unlockedPages(): number[] {
  const saved = JSON.parse(localStorage.getItem('hlm_uv') || '[]')
  if (!Array.isArray(saved)) throw new Error('判词记录格式异常')
  return saved
}

export function PanciView() {
  const [index, setIndex] = useState(0)
  const [visited, setVisited] = useState<number[]>([])
  const page = pages[index]

  useEffect(() => {
    try {
      const saved = unlockedPages()
      if (!saved.includes(index)) {
        saved.push(index)
        localStorage.setItem('hlm_uv', JSON.stringify(saved))
      }
      setVisited(saved)
    } catch {
      setVisited(previous => previous.includes(index) ? previous : [...previous, index])
    }
  }, [index])

  return <article id="uv" className="mx-auto max-w-3xl space-y-4 px-5 py-8">
    <header className="text-center"><p>{page.no} · {index + 1} / {pages.length}</p>
      <h1 className="text-2xl">{page.who}</h1></header>
    {page.img && <img src={page.img} alt={page.hua} className="mx-auto max-h-[40vh]" />}
    <p>{page.hua}</p>
    {page.isIndex ? <div className="grid gap-2 sm:grid-cols-2">
      {pages.slice(1).map((p, i) => <button key={p.no} className="hud-btn" onClick={() => setIndex(i + 1)}>
        {p.who}{visited.includes(i + 1) && ' · 已解锁'}
      </button>)}
    </div> : <><blockquote className="whitespace-pre-line text-center text-lg">{page.ci}</blockquote><p>{page.shi}</p></>}
    <div className="flex justify-center gap-3">
      <button className="hud-btn" onClick={() => setIndex((index + pages.length - 1) % pages.length)}>上一页</button>
      <button className="hud-btn" onClick={() => setIndex(0)}>目录</button>
      <button className="hud-btn" onClick={() => setIndex((index + 1) % pages.length)}>下一页</button>
    </div>
  </article>
}
