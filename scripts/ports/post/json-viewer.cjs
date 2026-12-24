const start = (x) => x.replace('el: HTMLElement,', 'el: HTMLTextAreaElement,').replace(/el\.focus\(\)/g, '(el.setSelectionRange(0, 0), el.focus())');
module.exports = { vue: { 'JsonViewer.vue': [start] }, svelte: { 'JsonViewer.svelte': [start] } };
