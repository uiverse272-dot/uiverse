module.exports = (cut, VUE, edit) => {
  edit((t) => t.replace(/\{parts\.map\(\(p\) => \[\n\s*<p key=\{p\.name\}>([\s\S]*?)<\/p>,\n\s*\.\.\.(p\.times\.map[\s\S]*?<\/button>\)),\n\s*\]\)\}/, '{parts.map((p) => <Fragment key={p.name}><p>$1</p>{$2}</Fragment>)}'));
};
