module.exports = (cut, VUE, edit) => {
  edit((t) => t.replace(/  const shared = \{[\s\S]*?\n  \};\n/, `  const leave = () => { if (value) void test(value); };
  /* our message replaces the browser's bubble, and with it the browser's focus on the first bad field */
  function refuse(e: React.SyntheticEvent<HTMLInputElement | HTMLTextAreaElement>) {
    e.preventDefault();
    if (e.currentTarget.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === e.currentTarget) e.currentTarget.focus();
    void test(value);
  }
`));
  const same = (VUE ? '{...props}' : '{...(props as object)}') + ' id={id} ref={input} value={value} maxLength={maxLength} aria-invalid={state === "bad"} aria-describedby={`${id}-msg`} required={required}';
  cut('<textarea {...(shared as ComponentProps<"textarea">)} required={required} rows={2} />', `<textarea ${same} rows={2} onChange={(e) => change(e.target.value)} onBlur={leave} onInvalid={refuse} />`);
  cut('<input {...shared} required={required} type={secret && shown ? "text" : type} />', `<input ${same} type={secret && shown ? "text" : type} onChange={(e) => change(e.target.value)} onBlur={leave} onInvalid={refuse} />`);
  cut('useRef<HTMLInputElement & HTMLTextAreaElement>', 'useRef<HTMLInputElement | HTMLTextAreaElement>');
  cut('"prefix" | "onChange" | "children"> & {', '"prefix" | "onChange" | "children" | "type"> & {\n  type?: string;');
};
