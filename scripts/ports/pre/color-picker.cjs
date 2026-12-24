module.exports = (cut) => {
  cut('import { useRef, useState, useSyncExternalStore }', 'import { useEffect, useRef, useState }');
  cut('const hasDropper = useSyncExternalStore(() => () => {}, () => Boolean(dropper()), () => false);', 'const [hasDropper, setHasDropper] = useState(false);\n  useEffect(() => { setHasDropper(Boolean(dropper())); }, []);');
  cut('if (value.toLowerCase() !== toHex(c) && toHex(fromHex(value)) !== toHex(c)) setC(fromHex(value, c.h));', 'useEffect(() => { if (value.toLowerCase() !== toHex(c) && toHex(fromHex(value)) !== toHex(c)) setC(fromHex(value, c.h)); }, [value]);');
};
