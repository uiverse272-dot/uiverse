const rest = [['v-bind="$attrs"', 'v-bind="$attrs as Shared"'], [/defineProps<\s*Shared &/, 'defineProps</* @vue-ignore */ Shared &']];
module.exports = {
  vue: { 'Popup.vue': [[':ref="show"', ':ref="show as VNodeRef"'], [/import \{ ([^}]*) \} from "vue";/, (_, a) => `import { ${a}, type VNodeRef } from "vue";`], ['({ currentTarget: el }) => {', '(e) => {\n          const el = e.currentTarget as HTMLElement;']], 'ActionMenu.vue': [['<slot />', '<slot>{{ label }}</slot>']], 'Select.vue': rest, 'MultiSelect.vue': rest },
  svelte: { 'ActionMenu.svelte': [['children = label,', 'children,'], ['{@render children?.()}', '{#if children}{@render children()}{:else}{label}{/if}']] },
};
