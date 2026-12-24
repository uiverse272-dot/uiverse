module.exports = (cut, VUE, edit) => {
  let hook = ''; edit((t) => t.replace(/\/\* runs from the number on screen[^\n]*\n/, '').replace(/function useCount\(to: number\) \{\n([\s\S]*?)\n  return shown;\n\}\n/, (_, b) => ((hook = b), '')));
  cut('const shown = useCount(total), format = m.format ?? plain;', '/* runs from the number on screen to the new one; the first one is there at once, on the server too */\n' + hook.replace(/\bto\b/g, 'total') + '\n  const format = m.format ?? plain;');
  cut('onPointerEnter={() => setOpen(true)}', 'onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}');
};
