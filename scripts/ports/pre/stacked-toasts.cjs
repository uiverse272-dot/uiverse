module.exports = (cut) => {
  cut('useSyncExternalStore, ', '');
  cut('const toasts = useSyncExternalStore(subscribe, () => list, () => NONE);', 'const [toasts, setToasts] = useState(NONE);\n  useEffect(() => { const read = () => setToasts(list); read(); return subscribe(read); }, []);');
};
