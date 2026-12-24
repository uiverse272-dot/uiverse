module.exports = (cut) => { cut('type ElementType, ', ''); cut('as?: ElementType;', 'as?: keyof HTMLElementTagNameMap;'); };
