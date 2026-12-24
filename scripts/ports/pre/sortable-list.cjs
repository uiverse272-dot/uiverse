module.exports = (cut, VUE, edit) => {
  cut('items, onChange, getId, getName, children, label, gap = 6,', 'items, onChange, getId, getName, label, gap = 6,');
  cut('  children: (item: T, handle: ReactNode, index: number) => ReactNode;\n', '');
  cut('import { useEffect, useLayoutEffect, useRef, useState, type ReactNode }', 'import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps }');
  cut('export function SortableList<T>({', `/** The grip of a row. Give it the \`handle\` that the list hands to each row. */
export function SortGrip({ ...rest }: ComponentProps<"button">) {
  return <button type="button" className="uv-sort-grip" {...rest}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" /></svg></button>;
}

export function SortableList<T>({`);
  edit((t) => t.replace(/          const handle = \([\s\S]*?\n          \);\n/, '').replace('>{children(item, handle, i)}</li>', () => VUE ? '><b>ROW</b></li>' : `><SortGrip aria-label={\`Move \${getName(item)}\`} aria-pressed={up}
              onPointerDown={(e) => { if (e.button || held) return; e.currentTarget.setPointerCapture(e.pointerId); lift(i, "pointer", e.clientY); }}
              onPointerMove={(e) => { if (up && dragging) { grab.current.y = e.clientY; follow(); } }}
              onPointerUp={() => dragging && drop()}
              onPointerCancel={() => dragging && drop(true)}
              onKeyDown={(e) => onKeyDown(e, i)}
              onBlur={() => up && !dragging && drop(true)} /></li>`));
  if (VUE) cut('  const moved = (i: number) =>', `  /** what a row's grip needs: <SortGrip v-bind="handle" /> */
  const handleOf = (item: T, i: number) => { const up = held?.from === i; return {
    "aria-label": \`Move \${getName(item)}\`,
    "aria-pressed": up,
    onPointerdown: (e: React.PointerEvent<HTMLElement>) => { if (e.button || held) return; e.currentTarget.setPointerCapture(e.pointerId); lift(i, "pointer", e.clientY); },
    onPointermove: (e: React.PointerEvent) => { if (up && dragging) { grab.current.y = e.clientY; follow(); } },
    onPointerup: () => { if (dragging) drop(); },
    onPointercancel: () => { if (dragging) drop(true); },
    onKeydown: (e: React.KeyboardEvent) => onKeyDown(e, i),
    onFocusout: () => { if (up && !dragging) drop(true); },
  }; };
  const moved = (i: number) =>`);
  edit((t) => t.replace(/\{\(s, handle, i\) => \(\n([\s\S]*?)\n        \)\}\n/, (_, a) => a.replace('{handle}', VUE ? '<i>HANDLE</i>' : '<i>HANDLE</i>') + '\n').replace('const [past, setPast]', 'const s = songs[0], i = 0;\n  const [past, setPast]'));
  edit((t) => t.replace(/ \*   <SortableList label="Set list"[\s\S]*? \*   <\/SortableList>/, () => VUE ? ` *   <SortableList label="Set list" :items="songs" @change="(next) => (songs = next)" :get-id="(s) => s.id" :get-name="(s) => s.title">
 *     <template #default="{ item, handle }"><div class="row">{{ item.title }}<SortGrip v-bind="handle" /></div></template>
 *   </SortableList>` : ` *   <SortableList label="Set list" items={songs} onChange={(next) => (songs = next)} getId={(s) => s.id} getName={(s) => s.title}>
 *     {#snippet row(song, handle)}<div class="row">{song.title}{@render handle()}</div>{/snippet}
 *   </SortableList>`));
  cut("Put `handle` where the grip should be.", VUE ? "Put the grip wherever you like in the row." : "Render `handle` where the grip should be.");
  cut('if (!held) return;\n    const { from } = held, to', 'if (!held || !list.current) return;\n    const { from } = held, to');
  /* moving a row in the page drops the focus of what is inside it */
  cut('useRef<{ index: number; top: number } | null>(null)', 'useRef<{ index: number; top: number; focus: Element | null } | null>(null)');
  cut('settle.current = { index: to, top: list.current!.children[from].getBoundingClientRect().top };', 'settle.current = { index: to, top: list.current!.children[from].getBoundingClientRect().top, focus: document.activeElement };');
  cut('    settle.current = null;\n', '    settle.current = null;\n    if (s.focus !== document.activeElement) (s.focus as HTMLElement | null)?.focus({ preventScroll: true });\n');
};
