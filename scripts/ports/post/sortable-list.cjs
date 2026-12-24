module.exports = {
  vue: {
    'SortableList.vue': [['<b>ROW</b>', '<slot :item="item" :index="i" :handle="handleOf(item, i)" />']],
    'SortableListExample.vue': [['<i>HANDLE</i>', '<SortGrip v-bind="handle" />'], [/const s = songs\[0\](,|;\n)\s*(const )?i = 0;\n/, ''], [/<SortableList\b((?:"[^"]*"|[^>"])*)>([\s\S]*?)<\/SortableList/, (_, a, b) => `<SortableList${a}><template #default="{ item, index, handle }">${b.replace(/\bs\./g, 'item.').replace(/\bi \+ 1/g, 'index + 1')}</template></SortableList`], ['import SortableList from', 'import SortGrip from "./SortGrip.vue";\nimport SortableList from']],
  },
  svelte: {
    'SortableList.svelte': [[/<SortGrip[\s\S]*?\/>(?=\s*<\/li>)/, (m) => `{#snippet handle()}${m}{/snippet}{@render row(item, handle, i)}`], [/\bitems,\n/, 'items,\n    row,\n'], ['items: T[];', 'items: T[];\n    /** draws one row: put {@render handle()} where the grip should be */\n    row: Snippet<[T, Snippet, number]>;'], (x) => (/type Snippet|import type \{ Snippet/.test(x) ? x : x.replace(/(<script[^>]*>\n(?:\s*\/\*\*[\s\S]*?\*\/\n)?)/, '$1  import type { Snippet } from "svelte";\n'))],
    'SortableListExample.svelte': [['<i>HANDLE</i>', '{@render handle()}'], [/const s = songs\[0\](,|;\n)\s*(const )?i = 0;\n/, ''], [/(<SortableList\b[\s\S]*?getName=\{[^}]*\}\s*>)([\s\S]*?)<\/SortableList/, (_, a, b) => `${a}{#snippet row(s, handle, i)}${b}{/snippet}</SortableList`]],
  },
};
