module.exports = (cut, VUE) => {
  cut('const Loading = createContext(false);\n', ''); cut('import { createContext, useContext, useEffect', 'import { useEffect');
  cut('if (loading && !seen) setSeen(true);', 'useEffect(() => { if (loading) setSeen(true); }, [loading]);');
  cut('<Loading value={loading}>{children}</Loading>', '{children}');
  cut('const loading = useContext(Loading);', 'const loading = false;');
  cut('loading, label, children, loadingText = `Loading ${label}`, loadedText = `${label} loaded`,', 'loading, label, children, loadingText, loadedText,'); cut('{loading ? loadingText : seen ? loadedText : ""}', '{loading ? (loadingText ?? `Loading ${label}`) : seen ? (loadedText ?? `${label} loaded`) : ""}');
};
