const CALMED = 'const [calm, setCalm] = useState(false);\n  useEffect(() => {\n    const q = matchMedia(CALM), read = () => setCalm(q.matches);\n    read();\n    q.addEventListener("change", read);\n    return () => q.removeEventListener("change", read);\n  }, []);\n  ';
module.exports = (cut, VUE, edit) => {
  cut('useSyncExternalStore, ', '');
  edit((t) => t.replace(/export function useCalm\(\) \{[\s\S]*?\n\}\n/, ''));
  cut('const calm = useCalm(), still = paused', CALMED + 'const still = paused');
  cut('const calm = useCalm(), [choice, setChoice] = useState<boolean>(), paused', CALMED + 'const [choice, setChoice] = useState<boolean>(), paused');
  cut('ease = stopped.current ? 0 : 1', 'ease = stopped.current || matchMedia(CALM).matches ? 0 : 1');
};
