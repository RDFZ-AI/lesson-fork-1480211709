import { useState } from 'react'
import type { Scene } from '@/types/domain'
import { MapView } from '@/views/MapView'
import { GardenView } from '@/views/GardenView'
import { PanciView } from '@/views/PanciView'
import { SearchView } from '@/views/SearchView'
import { WrongAnswers } from '@/views/WrongAnswers'

const tabs = ['游园', '太虚判词', '原文检索', '错题本'] as const

export default function App() {
  const [scene, setScene] = useState<Scene | null>(null)
  const [tab, setTab] = useState<(typeof tabs)[number]>('游园')

  return (
    <div className="flex h-full flex-col bg-paper">
      <main key={tab} className="relative min-h-0 flex-1 overflow-auto">
        {tab === '游园' && (scene
          ? <GardenView scene={scene} onBack={() => setScene(null)} />
          : <MapView onEnter={setScene} />)}
        {tab === '太虚判词' && <PanciView />}
        {tab === '原文检索' && <SearchView />}
        {tab === '错题本' && <WrongAnswers />}
      </main>
      <nav aria-label="主导航" className="flex justify-center gap-2 border-t border-ink/20 p-2">
        {tabs.map(name => <button key={name} className="hud-btn" aria-current={tab === name ? 'page' : undefined}
          onClick={() => setTab(name)}>{name}</button>)}
      </nav>
    </div>
  )
}
