import { createApp, h } from 'vue'
import { dance } from '../src/figure/dance'
import { FINISHES } from '../src/figure/finish'
import { figures } from '../src/figure/figures'
import PickleFigure from '../src/figure/PickleFigure.vue'
import type { Figure } from '../src/figure/rig'
import '../src/style.css'

const all: Record<string, Figure> = { ...figures, dance, ...Object.fromEntries(Object.entries(FINISHES).map(([id, { figure }]) => [`finish-${id}`, figure])) }
const asked = new URLSearchParams(location.search).get('ids')?.split(',').filter(Boolean)
const ids = asked?.length ? asked : Object.keys(all)
const moments = (figure: Figure) => (figure.beats ? figure.beats.map((_, i) => i) : [0, 0.33, 0.66, 1])

createApp({
  render: () => ids.map(id => {
    const figure = all[id]
    if (!figure) return h('p', { class: 'missing' }, `No figure called ${id}`)
    return h('section', { style: 'display:grid;grid-template-columns:repeat(6,200px);gap:8px;padding:8px' }, [
      h('strong', { style: 'grid-column:1/-1' }, id),
      ...moments(figure).map(still => h('div', { style: 'background:#fff' }, [h(PickleFigure, { figure, still })])),
    ])
  }),
}).mount('#app')
