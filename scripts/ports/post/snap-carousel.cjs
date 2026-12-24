const names = ['salt', 'pine', 'pier'];
module.exports = {
  vue: {
    'Carousel.vue': [['<b>SLIDE</b>', '<slot :item="item" :index="i" />']],
    'SnapCarouselExample.vue': [(x) => { let i = 0; return x.replace(/(<Carousel[^>]*>)/, '$1<template #default="{ item }">').replace('</Carousel', '</template></Carousel').replace(/<Place\b/g, () => `<Place v-if="item === '${names[i++]}'"`); }],
  },
  svelte: {
    'Carousel.svelte': [['<b>SLIDE</b>', '{@render slide(item, i)}'], [/let \{\s*items,/, 'let { items, slide,'], ['items: T[];', '\n    items: T[];\n    /** draws one item */\n    slide: Snippet<[T, number]>;'], [/<script lang="ts" generics="T">\n([\s\S]*?\*\/\n)?/, (m) => m + '  import type { Snippet } from "svelte";\n']],
    'SnapCarouselExample.svelte': [(x) => { let i = 0; return x.replace(/(<Carousel[^>]*>)/, '$1{#snippet slide(name)}').replace('</Carousel', '{/snippet}</Carousel').replace(/<Place\b[\s\S]*?<\/Place>|<Place\b[^>]*?\/>/g, (m) => { const n = names[i++]; return `${i === 1 ? '{#if' : '{:else if'} name === "${n}"}${m}${i === 3 ? '{/if}' : ''}`; }); }],
  },
};
