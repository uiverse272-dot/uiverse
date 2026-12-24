module.exports = (cut, VUE, edit) => {
  cut('type = "button", ...props }: ButtonProps) {', 'type = "button", children, ...props }: ButtonProps) {');
  cut('className={`uv-btn ${className}`} {...props} />', 'className={`uv-btn ${className}`} {...props}>{children}</button>');
  edit((t) => t.replace(/\(s: typeof state\)/, '(s: "idle" | "busy" | "done")'));
  cut('  const arrow = useRef<HTMLButtonElement>(null);\n', ''); cut('arrow.current?.focus();', 'root.current?.querySelector<HTMLButtonElement>("[aria-haspopup]")?.focus();'); cut('<Button icon ref={arrow}', '<Button icon');
};
