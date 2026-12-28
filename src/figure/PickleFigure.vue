<script setup lang="ts">
import { computed, onUnmounted, ref, useId, watch } from 'vue'
import { FLOOR, skeletonAt, type Figure, type Limb, type Point } from './rig'

const props = withDefaults(defineProps<{ figure: Figure; playing?: boolean; /** Moment shown while paused. */ still?: number }>(), { playing: false, still: 0.85 })

const CYCLE_MS = 2800
const BEAT_MS = 360
const progress = ref(props.still)
let frame = 0

function play(start: number) {
  frame = requestAnimationFrame(now => {
    const elapsed = now - start
    progress.value = props.figure.beats ? elapsed / (props.figure.beatMs ?? BEAT_MS) : (1 - Math.cos((elapsed / CYCLE_MS) * Math.PI * 2)) / 2
    play(start)
  })
}

watch(() => props.playing, playing => {
  cancelAnimationFrame(frame)
  if (playing) play(performance.now())
  else progress.value = props.still
}, { immediate: true })
onUnmounted(() => cancelAnimationFrame(frame))

const skinId = useId()
const body = computed(() => skeletonAt(props.figure, progress.value))
const front = computed(() => props.figure.view === 'front')
const facing = computed(() => front.value || props.figure.facesViewer)

const armsBehind = computed(() => (props.figure.armsBehind === 'upside-down' ? Math.abs(body.value.headAngle) > 80 : props.figure.armsBehind))

const limb = ({ root, joint, end }: Limb) => `M${root}L${joint}L${end}`
const place = ([x, y]: Point, angle = 0) => `translate(${x} ${y}) rotate(${angle})`
const trunk = computed(() => `M${body.value.hip}Q${body.value.neck} ${body.value.head}`)
const torsoAngle = computed(() =>
  (Math.atan2(body.value.neck[0] - body.value.hip[0], body.value.hip[1] - body.value.neck[1]) * 180) / Math.PI)

/** Bumps along the belly: distance up from the hip, sideways offset, size. */
const BUMPS = [[1, 4, 1.7], [9, -5, 1.4], [15, 5, 1.6], [24, -3, 1.7], [-6, -3, 1.4]] as const

const hands = computed(() => (front.value ? [body.value.arm.end, body.value.farArm.end] : [body.value.arm.end]))
const plateRadius = computed(() => ({ barbell: 12, bigbar: 18 } as Record<string, number>)[props.figure.load ?? ''])
const middle = computed((): Point => {
  const [a, b] = [body.value.arm.end, body.value.farArm.end]
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
})
/** On the calf side, just above the shoe. */
const heelPad = computed((): Point => {
  const { joint, end } = body.value.leg
  const [dx, dy] = [end[0] - joint[0], end[1] - joint[1]]
  const length = Math.hypot(dx, dy)
  return [end[0] - (dx * 6 + dy * 7) / length, end[1] - (dy * 6 - dx * 7) / length]
})
const sweatDrops = [[-17, -8, 0], [18, -12, 0.5], [21, 4, 1]] as const
const wave = 'M-40 0q10 -5 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0V70H-40Z'
const spin = ([x, y]: Point) => (Math.atan2(body.value.leg.end[1] - y, body.value.leg.end[0] - x) * 180) / Math.PI
const cableEnd = (to: 'hand' | 'foot2') => (to === 'hand' ? body.value.arm.end : body.value.farLeg.end)
</script>

<template>
  <svg class="pickle" viewBox="0 0 200 170" aria-hidden="true">
    <defs>
      <linearGradient :id="skinId" gradientUnits="userSpaceOnUse" x1="60" y1="20" x2="140" y2="150">
        <stop offset="0" stop-color="#a9c765" /><stop offset="1" stop-color="#7ba044" />
      </linearGradient>
      <clipPath :id="`${skinId}-pool`"><rect x="6" y="0" width="188" height="152" rx="14" /></clipPath>
    </defs>
    <ellipse class="shadow" cx="100" :cy="FLOOR + 3" rx="74" ry="4" />

    <template v-for="(prop, i) in figure.props" :key="i">
      <template v-if="prop.kind === 'block'">
        <path class="post" :d="`M${prop.x + prop.w / 2} ${prop.y + prop.h}V${FLOOR}`" />
        <rect class="pad" :x="prop.x" :y="prop.y" :width="prop.w" :height="prop.h" rx="3.5" />
      </template>
      <line v-else-if="prop.kind === 'line'" class="backrest" :x1="prop.from[0]" :y1="prop.from[1]" :x2="prop.to[0]" :y2="prop.to[1]" />
      <line v-else-if="prop.kind === 'rail'" class="post" :x1="prop.from[0]" :y1="prop.from[1]" :x2="prop.to[0]" :y2="prop.to[1]" />
      <line v-else-if="prop.kind === 'cable'" class="cable" :x1="prop.from[0]" :y1="prop.from[1]" :x2="cableEnd(prop.to)[0]" :y2="cableEnd(prop.to)[1]" />
      <g v-else-if="prop.kind === 'platform'">
        <path class="post" :d="`M100 ${body.leg.end[1] + 9}V${FLOOR}`" />
        <rect class="pad" x="78" :y="body.leg.end[1] + 6" width="44" height="6" rx="3" />
      </g>
      <g v-else-if="prop.kind === 'bike'">
        <path class="frame" :d="`M${prop.crank}L80 104M${prop.crank}L126 92L80 104M126 92L146 130M58 150H156M${prop.crank}L84 150M146 130V150`" />
        <g :transform="place([146, 130], spin(prop.crank))"><circle class="wheel" r="15" /><path class="spokes" d="M-15 0H15M0 -15V15" /></g>
        <path class="saddle" d="M70 104H92" /><path class="frame bars" d="M126 92L128 78H138" />
        <path class="crank" :d="`M${body.leg.end}L${body.farLeg.end}`" /><circle class="hub" :cx="prop.crank[0]" :cy="prop.crank[1]" r="3.4" />
      </g>
      <rect v-else-if="prop.kind === 'mat'" class="mat" x="40" y="148.5" width="126" height="5" rx="2.5" />
      <template v-else-if="prop.kind === 'band'" />
      <g v-else-if="prop.kind === 'water'" :clip-path="`url(#${skinId}-pool)`"><g :transform="`translate(0 ${prop.y - 5})`"><path class="water back" :d="wave" /></g></g>
      <g v-else-if="prop.kind === 'plate'" :transform="place(body.leg.end, prop.angle)"><line class="backrest" x1="11" x2="11" y1="-24" y2="14" /></g>
    </template>

    <g v-if="figure.load === 'widebar'">
      <line class="cable" x1="100" x2="100" y1="8" :y2="body.arm.end[1] - 2" />
      <line class="bar" x1="60" x2="140" :y1="body.arm.end[1]" :y2="body.arm.end[1]" />
    </g>

    <path class="limb" :class="{ far: !front }" :d="limb(body.farLeg)" />
    <g :transform="place(body.farLeg.end, front ? 0 : body.farToe)">
      <ellipse class="shoe" :cx="front ? -2 : 4" cy="1" :rx="front ? 6 : 8" ry="4.6" />
    </g>
    <template v-if="!front">
      <path class="limb far" :d="limb(body.farArm)" />
      <circle class="hand far-hand" :cx="body.farArm.end[0]" :cy="body.farArm.end[1]" r="3.6" />
    </template>
    <template v-if="armsBehind">
      <path class="limb" :d="limb(body.arm)" />
      <circle class="hand" :cx="body.arm.end[0]" :cy="body.arm.end[1]" r="3.8" />
    </template>

    <g :transform="place(body.head, body.headAngle)"><path class="stem" d="M0 -11Q0 -17 4 -19" /></g>
    <path class="trunk-outline" :d="trunk" />
    <path class="trunk" :d="trunk" :stroke="`url(#${skinId})`" />
    <g :transform="place(body.hip, torsoAngle)">
      <ellipse v-for="([up, side, r], i) in BUMPS" :key="i" class="bump" :cx="side" :cy="-up" :rx="r" :ry="r * 1.3" />
    </g>

    <g :transform="place(body.head, body.headAngle)">
      <path class="band" d="M-11.4 -5.5Q0 -8.5 11.4 -5.5" />
      <g :transform="facing ? undefined : 'translate(4.5 0)'">
        <path v-if="figure.face" class="smile lids" :d="figure.face === 'joy' ? 'M-6 2.5Q-3.8 -0.8 -1.6 2.5M1.6 2.5Q3.8 -0.8 6 2.5' : 'M-6 1Q-3.8 3.4 -1.6 1M1.6 1Q3.8 3.4 6 1'" />
        <template v-else><circle class="eye" cx="-3.8" cy="1.5" r="1.7" /><circle class="eye" cx="3.8" cy="1.5" r="1.7" /></template>
        <circle class="cheek" cx="-6.6" cy="5" r="1.8" /><circle v-if="facing" class="cheek" cx="6.6" cy="5" r="1.8" />
        <path v-if="figure.face === 'joy'" class="grin" d="M-3.4 4.6H3.4Q3 9.4 0 9.4T-3.4 4.6Z" />
        <path v-else class="smile" d="M-2.4 5Q0 8 2.4 5" />
        <path v-if="figure.goggles" class="goggles" d="M-7.4 -1.8H7.4V1.6Q7.4 4 4.8 4Q1.6 4 0 1.8Q-1.6 4 -4.8 4Q-7.4 4 -7.4 1.6Z" />
      </g>
    </g>

    <circle v-if="figure.load === 'bigbar'" class="weight" :cx="body.arm.end[0]" :cy="body.arm.end[1]" :r="plateRadius" />
    <path class="limb" :d="limb(body.leg)" />
    <g :transform="place(body.leg.end, front ? 0 : body.toe)">
      <ellipse class="shoe" :cx="front ? 2 : 4" cy="1" :rx="front ? 6 : 8" ry="4.6" />
    </g>
    <path v-if="front" class="limb" :d="limb(body.farArm)" />
    <path v-if="!armsBehind" class="limb" :d="limb(body.arm)" />

    <template v-if="plateRadius">
      <circle v-if="figure.load === 'barbell'" class="weight" :cx="body.arm.end[0]" :cy="body.arm.end[1]" :r="plateRadius" />
      <circle class="hub" :cx="body.arm.end[0]" :cy="body.arm.end[1]" r="3" />
    </template>
    <circle v-else-if="figure.load === 'heel'" class="pad" :cx="heelPad[0]" :cy="heelPad[1]" r="5.5" />
    <circle v-else-if="figure.load === 'ankle'" class="pad" :cx="body.leg.end[0]" :cy="body.leg.end[1] - 7" r="5.5" />
    <circle v-else-if="figure.load === 'ball'" class="weight" :cx="middle[0]" :cy="middle[1]" r="8.5" />
    <g v-for="(end, i) in hands" v-else :key="i" :transform="place(end)">
      <template v-if="figure.load === 'dumbbell'">
        <line class="bar" x1="-7" x2="7" /><rect class="weight" x="-11.5" y="-6" width="6.5" height="12" rx="2" />
        <rect class="weight" x="5" y="-6" width="6.5" height="12" rx="2" />
      </template>
      <line v-else-if="figure.load === 'handle'" class="bar" y1="-7" y2="7" />
      <circle v-if="!armsBehind" class="hand" r="3.8" />
    </g>
    <template v-for="(prop, i) in figure.props" :key="`front-${i}`">
      <path v-if="prop.kind === 'band'" class="band-loop" :d="`M${body.arm.end}L${body.leg.end[0] + 5} ${body.leg.end[1] - 5}L${body.farArm.end}`" />
      <g v-if="prop.kind === 'water'" :clip-path="`url(#${skinId}-pool)`"><g :transform="`translate(0 ${prop.y})`"><path class="water" :d="wave" /></g></g>
    </template>
    <g v-if="figure.sweat" :transform="place(body.head)">
      <path v-for="([x, y, delay], i) in sweatDrops" :key="i" class="sweat" :style="{ animationDelay: `${delay}s` }" :d="`M${x} ${y}q3.4 5 0 6.4q-3.4 -1.4 0 -6.4Z`" />
    </g>
  </svg>
</template>

<style scoped>
.pickle { --line: #2f4420; --limb: #47662b; display: block; inline-size: 100%; block-size: auto; overflow: visible; }
path, line { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.shadow { fill: rgb(30 50 35 / 0.1); }
.trunk-outline { stroke: var(--line); stroke-width: 27; }
.trunk { stroke-width: 23.6; }
.bump { fill: #5f8433; }
.stem { stroke: var(--line); stroke-width: 3.4; }
.limb { stroke: var(--limb); stroke-width: 6; }
.limb.far { stroke: #6a8650; }
.hand { fill: var(--limb); }
.far-hand { fill: #6a8650; }
.shoe { fill: #fffdf6; stroke: var(--line); stroke-width: 1.7; }
.band { stroke: #fffdf6; stroke-width: 4.2; stroke-linecap: butt; }
.eye { fill: #1f2d16; }
.cheek { fill: #e9a27c; opacity: 0.85; }
.smile { stroke: #1f2d16; stroke-width: 1.4; }
.weight { fill: #e0a63f; stroke: var(--line); stroke-width: 1.7; }
.hub { fill: var(--line); }
.bar { stroke: var(--line); stroke-width: 3.2; }
.pad { fill: #8fa39c; }
.post { stroke: #bccac5; stroke-width: 4; }
.backrest { stroke: #8fa39c; stroke-width: 7; }
.cable { stroke: #8d9d98; stroke-width: 1.4; }
.grin { fill: #7c2f26; stroke: #1f2d16; stroke-width: 1.1; }
.goggles { fill: #7cc6e0; stroke: #1f2d16; stroke-width: 1.5; }
.frame { stroke: #54409a; stroke-width: 4.5; }
.bars, .crank { stroke: var(--line); stroke-width: 3.6; }
.saddle { stroke: var(--line); stroke-width: 6; }
.wheel { fill: #fffdf6; stroke: var(--line); stroke-width: 4; }
.spokes { stroke: var(--line); stroke-width: 1.4; }
.band-loop { stroke: #ee6f52; stroke-width: 3; }
.mat { fill: #54409a; }
.water { fill: #4a9fdc; opacity: 0.72; }
.water.back { fill: #7cc6e0; opacity: 1; }
.sweat { fill: #6cbfe6; stroke: var(--line); stroke-width: 1; }
@media (prefers-reduced-motion: no-preference) {
  .water { animation: wave 1.6s linear infinite; }
  .water.back { animation-duration: 2.4s; animation-direction: reverse; }
  .sweat { animation: drip 1.5s ease-in infinite both; }
}
@keyframes wave { to { transform: translateX(-40px); } }
@keyframes drip { 0% { opacity: 0; } 25% { opacity: 1; } 100% { transform: translateY(16px); opacity: 0; } }
</style>
