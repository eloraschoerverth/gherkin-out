<template>
  <svg viewBox="0 0 32 40" aria-hidden="true">
    <path class="stem" d="M16 6Q16 3 19 2" />
    <rect class="skin" x="5" y="5" width="22" height="33" rx="11" />
    <path class="band" d="M6 14Q16 10 26 14" />
    <circle cx="12" cy="20.5" r="1.7" /><circle cx="20" cy="20.5" r="1.7" />
    <path class="smile" d="M12.5 25Q16 28.5 19.5 25" />
  </svg>
</template>

<style scoped>
svg { display: block; }
path { fill: none; stroke-linecap: round; }
.stem { stroke: #2f4420; stroke-width: 2.6; }
.skin { fill: #93b653; stroke: #2f4420; stroke-width: 2; }
.band { stroke: #fffdf6; stroke-width: 3; stroke-linecap: butt; }
circle { fill: #1f2d16; }
.smile { stroke: #1f2d16; stroke-width: 1.7; }
</style>
