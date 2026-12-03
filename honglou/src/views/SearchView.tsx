import { useEffect, useRef, useState } from 'react'

interface Chapter { h: number; n: string; t: string }
interface Match { chapter: Chapter; offset: number; word: string; title: boolean }
const variants: Record<string, string> = { 宵: '霄', 霄: '宵', 顽: '玩', 玩: '顽', 捱: '挨', 挨: '捱', 妆: '粧', 粧: '妆' }

async function loadBook() {
  async function fetchData(file: string) {
    const response = await fetch(import.meta.env.BASE_URL + 'data/' + file)
    if (!response.ok) throw new Error(file)
    return response
  }
  const [encoded, titles]: [string, Pick<Chapter, 'h' | 'n'>[]] = await Promise.all([
    fetchData('hlm_text.b64').then(r => r.text()),
    fetchData('huimu.json').then(r => r.json()),
  ])
  const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0))
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  const chapters: Chapter[] = await new Response(stream).json()
  const names = new Map(titles.map(({ h, n }) => [h, n]))
  return chapters.map(c => ({ ...c, n: names.get(c.h) ?? '' }))
}

let book: ReturnType<typeof loadBook> | undefined

function search(chapters: Chapter[], query: string) {
  const matches: Match[] = []
  if (query.length < 2) return matches
  const words = [query]
  for (let i = 0; i < query.length; i++) {
    if (variants[query[i]]) words.push(query.slice(0, i) + variants[query[i]] + query.slice(i + 1))
  }
  for (const chapter of chapters) {
    const word = words.find(w => chapter.n.includes(w))
    if (word) matches.push({ chapter, word, offset: chapter.n.indexOf(word), title: true })
    if (matches.length === 12) break
  }
  for (const chapter of chapters) {
    let count = 0
    for (const word of words) {
      let offset = chapter.t.indexOf(word)
      while (offset >= 0 && count < 2) {
        matches.push({ chapter, word, offset, title: false })
        if (matches.length === 60) return matches
        count++
        offset = chapter.t.indexOf(word, offset + word.length)
      }
      if (count === 2) break
    }
  }
  return matches
}

export function SearchView() {
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [error, setError] = useState(false)
  const [query, setQuery] = useState('')
  const [reading, setReading] = useState<Match | null>(null)
  const mark = useRef<HTMLElement>(null)
  useEffect(() => {
    book ??= loadBook().catch(err => { book = undefined; throw err })
    book.then(setChapters, () => setError(true))
  }, [])
  useEffect(() => { mark.current?.scrollIntoView({ block: 'center' }) }, [reading])

  const q = query.trim()
  const results = search(chapters, q)
  if (reading) {
    const { chapter, offset, word, title } = reading
    return <article className="mx-auto max-w-2xl space-y-4 px-5 py-8">
      <button className="hud-btn sticky top-2" onClick={() => setReading(null)}>‹ 返回检索</button>
      <h1 className="text-xl">第{chapter.h}回 {chapter.n}</h1>
      <p className="whitespace-pre-line leading-loose">{title ? chapter.t : <>
        {chapter.t.slice(0, offset)}<mark ref={mark}>{word}</mark>{chapter.t.slice(offset + word.length)}
      </>}</p>
    </article>
  }
  return <section className="mx-auto max-w-2xl space-y-4 px-5 py-8">
    <h1 className="text-center text-2xl">原文检索</h1>
    <input type="search" aria-label="搜原文或回目" placeholder="搜原文或回目，输入至少两个字"
      className="w-full rounded border border-ink/30 bg-paper-light p-3" value={query} onChange={e => setQuery(e.target.value)} />
    <p role="status">{error ? '原文载入失败，请检查网络和浏览器解压支持，再重新进入检索。'
      : !chapters.length ? '正在载入一百二十回原文…' : !q ? '一百二十回回目'
      : q.length < 2 ? '请输入至少两个字' : results.length ? '找到 ' + results.length + ' 处（最多显示 60 处）' : '没有找到「' + q + '」'}</p>
    <ul className="space-y-3">{!q ? chapters.map(chapter => <li key={chapter.h}>
      <button onClick={() => setReading({ chapter, title: true, offset: 0, word: '' })}>第{chapter.h}回 {chapter.n}</button>
    </li>) : results.map(hit => {
      const { chapter, offset, word, title } = hit
      const text = title ? chapter.n : chapter.t
      return <li key={[chapter.h, title, offset, word].join('-')}><button className="text-left" onClick={() => setReading(hit)}>
        <span className="text-seal">第{chapter.h}回 {title && '回目 '}</span>
        {text.slice(Math.max(0, offset - 32), offset)}<mark>{word}</mark>{text.slice(offset + word.length, offset + word.length + 32)}
      </button></li>
    })}</ul>
  </section>
}
