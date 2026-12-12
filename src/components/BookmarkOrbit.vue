<template>
  <div class="orbit" aria-hidden="true">
    <svg class="paths" viewBox="0 0 1360 370" preserveAspectRatio="none" fill="none">
      <g stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="4 7">
        <path d="M-20 184 C86 240 204 178 178 136 C153 96 107 182 202 243 Q270 288 362 256" />
        <path d="M1004 263 C1110 231 1235 130 1182 115 C1136 102 1158 231 1380 195" />
      </g>
      <path fill="currentColor" d="M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10" transform="translate(300 56)" />
      <path fill="currentColor" transform="translate(31 16)" d="M1054 170Q1056 184 1068 185Q1056 186 1054 200Q1053 186 1040 185Q1053 184 1054 170Z"/>
      <circle cx="205" cy="199" r="3" fill="currentColor"/><circle cx="1224" cy="263" r="4" fill="currentColor"/>
    </svg>
    <span v-for="site in ['figma', 'github-icon', 'dribbble-icon', 'notion-icon', 'slack-icon', 'google-drive-2020']" :key="site" :class="site">
      <img :src="'/sites/' + site + '.svg'" width="38" height="38" alt="">
    </span>
  </div>
</template>

<style scoped>
.orbit { pointer-events: none; position: absolute; inset: 0; margin: auto; z-index: -1; max-width: 1360px; }
.paths { position: absolute; inset: 0; width: 100%; height: 100%; color: var(--blue); opacity: .29; }
span {
  --unit: clamp(44px, 4.55vw, 66px);
  display: grid; place-items: center; position: absolute; width: var(--unit); aspect-ratio: 1;
  border-radius: 25%; background: linear-gradient(135deg,#fff 40%,#f5f8ff);
  border: 1px solid #fff; box-shadow: 0 2px 4px #243b840c, 0 10px 22px #3b5aaf16, 0 0 0 1px #3457a612, inset 0 -3px 2px #364f8b07;
}
img { width: 56%; height: 56%; object-fit: contain; }
.figma { left: 13%; top: 16%; transform: rotate(-13deg); }
.figma img { height: 62%; width: 62%; }
.github-icon { left: 5%; top: 57%; transform: rotate(11deg) scale(.87); }
.dribbble-icon { left: 21%; top: 68%; transform: rotate(-10deg) scale(.77); }
.notion-icon { right: 13%; top: 16%; transform: rotate(13deg); }
.slack-icon { right: 5%; top: 56%; transform: rotate(-10deg) scale(.89); }
.google-drive-2020 { right: 21%; top: 69%; transform: rotate(9deg) scale(.76); }
:global(.dark .orbit span) { background: #edf1ff; opacity: .88; box-shadow: 0 5px 25px #0003; }
@media (min-width: 1101px) {
  .orbit:not(:lang(zh),:lang(en)) .figma { left: 9%; }
  .orbit:not(:lang(zh),:lang(en)) .notion-icon { right: 9%; }
}
@media (max-width: 1100px) {
  .figma { left: 9%; } .notion-icon { right: 9%; }
  .dribbble-icon { left: 17%; } .google-drive-2020 { right: 17%; }
}
@media (min-width: 761px) and (max-width: 900px) {
  .dribbble-icon, .google-drive-2020 { display: none; }
}
@media (max-width: 760px) {
  .dribbble-icon, .google-drive-2020, .paths { display: none; }
  span { --unit: clamp(32px,8.5vw,45px); }
  .figma { left: 8%; top: 11%; } .notion-icon { right: 8%; top: 10%; }
  .github-icon { left: 5%; top: 36%; } .slack-icon { right: 5%; top: 36%; }
  .orbit::after, .orbit::before { content: ""; position: absolute; top: 28%; left: 16%; width: 5px; height: 5px; background: #92aaff; border-radius: 50%; }
  .orbit::after { left: auto; right: 16%; }
}
@media (max-width: 599px) {
  .orbit:lang(en) .slack-icon, .orbit:lang(en) .github-icon { display: none; }
  .orbit span:not(:lang(zh),:lang(en)), .orbit:not(:lang(zh),:lang(ja))::before, .orbit:not(:lang(zh),:lang(ja))::after { display: none; }
}
@media (max-width: 374px) {
  .figma, .notion-icon { top: 3%; }
  .github-icon, .slack-icon { top: 35%; }
  .orbit::after, .orbit::before { display: none; }
}
</style>
