module.exports = (cut) => {
  cut('import { cloneElement, useEffect', 'import { useEffect'); cut('type ReactElement, ', '');
  cut('/* moving between neighbours skips the wait */\nlet lastHidden = 0;\n\ntype Trigger = ReactElement<{ "aria-describedby"?: string; "aria-expanded"?: boolean; "aria-controls"?: string; onClick?: () => void }>;\n', '/* moving between neighbours skips the wait */\nexport const hidden = { at: 0 };\n');
  cut('children: Trigger })', 'children: ReactNode })'); cut('trigger: Trigger;', 'trigger: ReactNode;');
  cut('lastHidden = Date.now()', 'hidden.at = Date.now()'); cut('Date.now() - lastHidden', 'Date.now() - hidden.at');
  cut('useEffect(() => () => { clearTimeout(timer.current); unpin.current?.(); }, []);', 'useEffect(() => {\n    box.current!.firstElementChild?.setAttribute("aria-describedby", id);\n    return () => { clearTimeout(timer.current); unpin.current?.(); };\n  }, []);');
  cut('{cloneElement(children, { "aria-describedby": id })}', '{children}');
  cut('  useEffect(() => {\n    if (!open) return;\n    const target', '  useEffect(() => {\n    const button = box.current!.firstElementChild;\n    button?.setAttribute("aria-expanded", String(open));\n    button?.setAttribute("aria-controls", id);\n  }, [open]);\n\n  useEffect(() => {\n    if (!open) return;\n    const target');
  cut('<span ref={box} style={{ display: "contents" }}>{cloneElement(trigger, { "aria-expanded": open, "aria-controls": id, onClick: () => setOpen(!open) })}</span>', '<span ref={box} style={{ display: "contents" }} onClick={() => setOpen(!open)}>{trigger}</span>');
};
