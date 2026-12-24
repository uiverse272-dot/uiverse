module.exports = (cut, VUE, edit) => {
  cut('const [unit, by] = (size ?? 0) < 1e6 ? ["KB", 1e3] : (size ?? 0) < 1e9 ? ["MB", 1e6] : ["GB", 1e9];', 'const [unit, by] = ((size ?? 0) < 1e6 ? ["KB", 1e3] : (size ?? 0) < 1e9 ? ["MB", 1e6] : ["GB", 1e9]) as [string, number];');
  edit((t) => t.replace(/function useFakeUpload[\s\S]*?\n\}\n/, `type Upload = { progress: number; status: UploadStatus; tries: number };
const START: Upload = { progress: 0, status: "uploading", tries: 0 };
function fakeUpload(show: (upload: Upload) => void, failsAt?: number) {
  let now = START, timer: ReturnType<typeof setInterval> | undefined;
  const set = (next: Upload) => { now = next; show(now); if (now.status !== "uploading") clearInterval(timer); };
  const start = () => {
    clearInterval(timer);
    timer = setInterval(() => {
      const luck = Math.random(), progress = Math.min(1, now.progress + (luck < 0.25 ? 0 : luck * 0.035));
      if (failsAt && !now.tries && progress >= failsAt) set({ ...now, status: "failed" });
      else set({ ...now, progress, status: progress === 1 ? "done" : now.status });
    }, 60);
  };
  return {
    start, stop: () => clearInterval(timer),
    cancel: () => set({ ...now, status: "cancelled" }),
    retry: () => { set({ progress: 0, status: "uploading", tries: now.tries + 1 }); start(); },
  };
}
`));
  cut('const guide = useFakeUpload();', 'const [guide, setGuide] = useState(START), [film, setFilm] = useState(START);\n  const [sending] = useState(() => ({ guide: fakeUpload(setGuide), film: fakeUpload(setFilm, 0.62) }));\n  useEffect(() => { sending.guide.start(); sending.film.start(); return () => { sending.guide.stop(); sending.film.stop(); }; }, []);');
  cut('  const film = useFakeUpload(0.62);\n', '');
  edit((t) => t.replace(/\b(guide|film)\.(cancel|retry)\b/g, 'sending.$1.$2'));
};
