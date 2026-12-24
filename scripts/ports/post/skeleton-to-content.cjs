module.exports = {
  vue: {
    'Skeleton.vue': [[/import \{ ([^}]*) \} from "vue";/, (_, a) => `import { provide, ${a} } from "vue";`], [/\n\/\* content that was there/, '\n/* every Bone inside reads this */\nprovide("uv-skeleton", () => loading);\n\n/* content that was there']],
    'Bone.vue': [[/(import \{ )?([^}\n]*)(\} from "vue";)?/, (m) => m], ['const loading = false;', 'const loading = inject<() => boolean>("uv-skeleton", () => false);'], [/loading \|\| undefined/, 'loading() || undefined'], (x) => (/from "vue"/.test(x) ? x.replace(/import \{ /, 'import { inject, ') : x.replace('<script setup lang="ts">\n', '<script setup lang="ts">\nimport { inject } from "vue";\n'))],
  },
  svelte: {
    'Skeleton.svelte': [['import { untrack,', 'import { setContext, untrack,'], ['  /* content that was there', '  /* every Bone inside reads this */\n  setContext("uv-skeleton", () => loading);\n\n  /* content that was there']],
    'Bone.svelte': [['import { type Snippet }', 'import { getContext, type Snippet }'], ['const loading = false;', 'const loading = getContext<(() => boolean) | undefined>("uv-skeleton");'], ['loading || undefined', 'loading?.() || undefined'], ['style?: Record<string, string | number>;', 'style?: string;'], ['--_n: {lines}; --_w: {width}; --_d: {`${delay}ms`}; {style ?? \'\'}"', '--_d: {delay}ms; {style ?? \'\'}"\n  style:--_n={lines}\n  style:--_w={width}']],
  },
};
