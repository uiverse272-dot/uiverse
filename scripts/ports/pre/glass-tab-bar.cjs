module.exports = (cut, VUE, edit) => {
  cut('type ReactNode, type RefObject }', 'type ReactNode }');
  cut('export function useGlass(ref: RefObject<HTMLElement | null>, { rim = 18, pull = 40, blur = 1 } = {}) {\n  const id = `uv-glass-${useId().replace(/\\W/g, "")}`;\n  useEffect(() => {\n    const el = ref.current;\n', 'export function glass(el: HTMLElement, { rim = 18, pull = 40, blur = 1 } = {}) {\n    const id = `uv-glass-${++count}`;\n');
  cut('if (!el || !/Chrome\\//.test(navigator.userAgent)) return;', 'if (!/Chrome\\//.test(navigator.userAgent)) return () => {};');
  cut('  }, [ref, id, rim, pull, blur]);\n}', '}');
  cut('/**\n * Bends whatever', 'let count = 0;\n\n/**\n * Bends whatever');
  cut('reads that map as a backdrop.\n', 'reads that map as a backdrop.\n * Returns a function that takes it off again.\n');
  cut('useGlass(bar, { rim: 30, pull: 74, blur: 1.4 });', 'useEffect(() => glass(bar.current!, { rim: 30, pull: 74, blur: 1.4 }), []);');
  cut('import { useEffect, useId, useRef', 'import { useEffect, useRef');
  cut('useRef<(goal: number, held: boolean) => void>(() => {});', 'useRef<(goal: number, held: boolean) => void>(null!);'); cut('go.current(', 'go.current?.(', true);
};
