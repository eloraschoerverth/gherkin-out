<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { FLOOR, skeletonAt, type Figure, type Limb, type Point } from './rig'

const props = withDefaults(defineProps<{ figure: Figure; playing?: boolean }>(), { playing: false })

const CYCLE_MS = 2800
const STILL = 0.85
const progress = ref(STILL)
let frame = 0

function play(start: number) {
  frame = requestAnimationFrame(now => {
    progress.value = (1 - Math.cos(((now - start) / CYCLE_MS) * Math.PI * 2)) / 2
    play(start)
  })
}

watch(() => props.playing, playing => {
  cancelAnimationFrame(frame)
  if (playing) play(performance.now())
  else progress.value = STILL
}, { immediate: true })
onUnmounted(() => cancelAnimationFrame(frame))

const body = computed(() => skeletonAt(props.figure, progress.value))
const front = computed(() => props.figure.view === 'front')

const points = (...list: Point[]) => list.map(p => p.join(',')).join(' ')
const limb = ({ root, joint, end }: Limb) => points(root, joint, end)
const thigh = ({ root, joint }: Limb): string => {
  const cut: Point = [root[0] + (joint[0] - root[0]) * 0.6, root[1] + (joint[1] - root[1]) * 0.6]
  return points(root, cut)
}
const place = ([x, y]: Point, angle = 0) => `translate(${x} ${y}) rotate(${angle})`

const plateLoad = computed(() => props.figure.load === 'barbell' || props.figure.load === 'bigbar')
const plateRadius = computed(() => (props.figure.load === 'bigbar' ? 18 : 12))
const cableEnd = (to: 'hand' | 'foot2') => (to === 'hand' ? body.value.arm.end : body.value.farLeg.end)
</script>

<template>
  <svg class="hare" viewBox="0 0 200 170" aria-hidden="true">
    <line class="floor" x1="22" x2="178" :y1="FLOOR + 1" :y2="FLOOR + 1" />

    <template v-for="(prop, i) in figure.props" :key="i">
      <template v-if="prop.kind === 'block'">
        <path class="post" :d="`M${prop.x + prop.w / 2} ${prop.y + prop.h}V${FLOOR}`" />
        <rect class="pad" :x="prop.x" :y="prop.y" :width="prop.w" :height="prop.h" rx="3.5" />
      </template>
      <line v-else-if="prop.kind === 'line'" class="backrest" :x1="prop.from[0]" :y1="prop.from[1]" :x2="prop.to[0]" :y2="prop.to[1]" />
      <line v-else-if="prop.kind === 'rail'" class="post" :x1="prop.from[0]" :y1="prop.from[1]" :x2="prop.to[0]" :y2="prop.to[1]" />
      <line v-else-if="prop.kind === 'cable'" class="cable" :x1="prop.from[0]" :y1="prop.from[1]" :x2="cableEnd(prop.to)[0]" :y2="cableEnd(prop.to)[1]" />
      <g v-else :transform="place(body.leg.end, prop.angle)"><line class="backrest" x1="11" x2="11" y1="-24" y2="14" /></g>
    </template>

    <g v-if="figure.load === 'widebar'">
      <line class="cable" x1="100" x2="100" y1="8" :y2="body.arm.end[1] - 2" />
      <line class="bar" x1="60" x2="140" :y1="body.arm.end[1]" :y2="body.arm.end[1]" />
    </g>

    <g :class="{ far: !front }">
      <polyline class="outline" :points="limb(body.farLeg)" />
      <g :transform="place(body.farLeg.end, front ? 0 : body.farToe)">
        <ellipse class="shoe" :cx="front ? -2 : 5" cy="1.5" :rx="front ? 6 : 8.5" ry="4.5" />
      </g>
      <polyline class="fur" :points="limb(body.farLeg)" />
      <polyline class="shorts" :points="thigh(body.farLeg)" />
      <template v-if="!front">
        <polyline class="outline" :points="limb(body.farArm)" />
        <polyline class="fur" :points="limb(body.farArm)" />
      </template>
    </g>

    <g v-if="!front" :transform="place(body.hip, -20)"><circle class="tail" cx="-9" cy="0" r="5.5" /></g>

    <polyline class="torso-outline" :points="points(body.hip, body.neck)" />
    <polyline class="outline" :points="limb(body.leg)" />
    <g :transform="place(body.leg.end, front ? 0 : body.toe)">
      <ellipse class="shoe" :cx="front ? 2 : 5" cy="1.5" :rx="front ? 6 : 8.5" ry="4.5" />
    </g>
    <polyline class="fur" :points="limb(body.leg)" />
    <polyline class="shirt" :points="points(body.hip, body.neck)" />
    <polyline class="shorts" :points="thigh(body.leg)" />
    <circle class="hips" :cx="body.hip[0]" :cy="body.hip[1]" r="8" />

    <template v-if="figure.armsBehind">
      <polyline class="outline" :points="limb(body.arm)" />
      <polyline class="fur" :points="limb(body.arm)" />
    </template>

    <g :transform="place(body.head, body.headAngle)">
      <template v-if="front">
        <g v-for="side in [-1, 1]" :key="side" :transform="`translate(${side * 6} -11) rotate(${side * 9})`">
          <ellipse class="ear" cy="-10" rx="4.6" ry="12" />
          <ellipse class="ear-inner" cy="-9" rx="1.8" ry="7.5" />
        </g>
        <ellipse class="skull" rx="15" ry="13.5" />
        <circle class="eye" cx="-5.5" cy="-1" r="1.7" /><circle class="eye" cx="5.5" cy="-1" r="1.7" />
        <circle class="cheek" cx="-9" cy="4" r="2.6" /><circle class="cheek" cx="9" cy="4" r="2.6" />
        <path class="smile" d="M-2.8 4.2Q-1.4 6.2 0 4.2Q1.4 6.2 2.8 4.2" />
      </template>
      <template v-else>
        <g transform="translate(-1 -10) rotate(-4)"><ellipse class="ear ear-far" cy="-10" rx="4.6" ry="12" /></g>
        <g transform="translate(-6 -9) rotate(-22)">
          <ellipse class="ear" cy="-10" rx="4.6" ry="12" />
          <ellipse class="ear-inner" cy="-9" rx="1.8" ry="7.5" />
        </g>
        <ellipse class="skull" rx="15" ry="13.5" />
        <circle class="eye" cx="7" cy="-1.5" r="1.8" />
        <circle class="cheek" cx="4" cy="4" r="2.8" />
        <path class="smile" d="M10.5 4Q9 6.4 7 5" />
      </template>
    </g>

    <template v-if="front">
      <polyline class="outline" :points="limb(body.farArm)" />
      <polyline class="fur" :points="limb(body.farArm)" />
    </template>
    <circle v-if="figure.load === 'bigbar'" class="weight" :cx="body.arm.end[0]" :cy="body.arm.end[1]" :r="plateRadius" />
    <template v-if="!figure.armsBehind">
      <polyline class="outline" :points="limb(body.arm)" />
      <polyline class="fur" :points="limb(body.arm)" />
    </template>

    <template v-if="plateLoad">
      <circle v-if="figure.load === 'barbell'" class="weight" :cx="body.arm.end[0]" :cy="body.arm.end[1]" :r="plateRadius" />
      <circle class="hub" :cx="body.arm.end[0]" :cy="body.arm.end[1]" r="3" />
    </template>
    <template v-else-if="figure.load === 'dumbbell'">
      <g v-for="(end, i) in front ? [body.arm.end, body.farArm.end] : [body.arm.end]" :key="i" :transform="place(end)">
        <line class="bar" x1="-7" x2="7" /><rect class="weight" x="-11" y="-6" width="6" height="12" rx="2" />
        <rect class="weight" x="5" y="-6" width="6" height="12" rx="2" />
      </g>
    </template>
    <template v-else-if="figure.load === 'handle'">
      <g v-for="(end, i) in front ? [body.arm.end, body.farArm.end] : [body.arm.end]" :key="i" :transform="place(end)">
        <line class="bar" y1="-7" y2="7" />
      </g>
    </template>
    <circle v-else-if="figure.load === 'ankle'" class="pad" :cx="body.leg.end[0]" :cy="body.leg.end[1] - 7" r="5.5" />
  </svg>
</template>

<style scoped>
.hare { --line: #2c3b37; --fur: #fdfbf6; display: block; inline-size: 100%; block-size: auto; overflow: visible; }
.hare * { vector-effect: none; }
polyline, line, path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.outline { stroke: var(--line); stroke-width: 11.5; }
.fur { stroke: var(--fur); stroke-width: 8; }
.torso-outline { stroke: var(--line); stroke-width: 22; }
.shirt { stroke: var(--accent); stroke-width: 18.5; }
.shorts { stroke: #35514a; stroke-width: 8.6; }
.hips { fill: #35514a; }
.shoe { fill: var(--line); }
.far { filter: brightness(0.9); }
.tail, .skull, .ear { fill: var(--fur); stroke: var(--line); stroke-width: 1.8; }
.ear-far { fill: #ece8df; }
.ear-inner, .cheek { fill: #eebfa6; }
.eye { fill: var(--line); }
.smile { stroke: var(--line); stroke-width: 1.4; }
.weight { fill: #d8a24a; stroke: var(--line); stroke-width: 1.8; }
.hub { fill: var(--line); }
.bar { stroke: var(--line); stroke-width: 3.2; }
.pad { fill: #a9b8b3; }
.post { stroke: #c3cecb; stroke-width: 4; }
.backrest { stroke: #a9b8b3; stroke-width: 7; }
.cable { stroke: #8d9d98; stroke-width: 1.4; }
.floor { stroke: #cdd6d3; stroke-width: 2; }
</style>
