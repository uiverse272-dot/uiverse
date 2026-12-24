module.exports = (cut, VUE, edit) => {
  edit((t) => t.replace(/function Area\([\s\S]*?\n\}\n/, '').replace(/<Area box=\{box\} kind="(\w+)"/g, '<div ref={box} className={`uv-cur uv-cur-$1 ${className}`}').replace(/<\/Area>/g, '</div>').replace(/children, (style, )?\.\.\.rest \}: (AreaProps|Omit<AreaProps)/g, 'children, className = "", $1...rest }: $2').replace('stamps = STAMPS', 'stamps').replace('stamps[p.n % stamps.length]', '(stamps ?? STAMPS)[p.n % (stamps ?? STAMPS).length]').replace('type RefObject', '').replace('ReactNode,  }', 'ReactNode }'));
};
