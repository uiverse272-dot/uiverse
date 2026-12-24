module.exports = (cut, VUE, edit) => {
  cut('useReducer, ', '');
  cut('const [, redraw] = useReducer((n: number) => n + 1, 0);\n', 'const [draws, setDraws] = useState(0); /* counts up to draw the box again */\n');
  cut('redraw(); /* also', 'setDraws(draws + 1); /* also');
  cut('<input\n      {...props} ref={input}', '<input\n      {...props} data-n={undefined} ref={input}');
  cut('} & Pick<ComponentProps<typeof CreditCard>, "brand" | "mark" | "note">) {', '  /** the name or logo at the top of the card */\n  brand?: ReactNode;\n  /** the network\'s logo at the bottom */\n  mark?: ReactNode;\n  /** small print on the back */\n  note?: ReactNode;\n}) {');
  cut('"aria-describedby": `${id}-${name}-err`,\n    onBlur: () => { if (card[name]) setErrors({ ...errors, [name]: check(name) }); },\n  });', '"aria-describedby": `${id}-${name}-err`,\n  });\n  const leave = (name: Field) => { if (card[name]) setErrors({ ...errors, [name]: check(name) }); };');
  cut('onDigits={(v) => change("number", v)} />', 'onDigits={(v) => change("number", v)} onBlur={() => leave("number")} />');
  cut('onChange={(e) => change("name", e.target.value)} />', 'onChange={(e) => change("name", e.target.value)} onBlur={() => leave("name")} />');
  cut('onDigits={(v) => change("expiry", v)} />', 'onDigits={(v) => change("expiry", v)} onBlur={() => leave("expiry")} />');
  cut('field("cvc").onBlur();', 'leave("cvc");');
  cut('dir="ltr" value={shown}', 'dir="ltr" data-hold value={shown}');
};
