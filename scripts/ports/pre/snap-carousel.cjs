module.exports = (cut, VUE, edit) => {
  edit((t) => t.replace(/const query = [\s\S]*?\n  \);\n/, ''));
  cut('import { Children, useEffect, useRef, useState, useSyncExternalStore, type ReactNode }', 'import { useEffect, useRef, useState, type ReactNode }');
  cut('export function Carousel({ children, label, autoplay = 0 }: { children: ReactNode; label', 'export function Carousel<T>({ items, label, autoplay = 0 }: { items: T[]; label');
  cut('  const slides = Children.toArray(children);\n  const last = slides.length - 1;\n', '  const last = items.length - 1;\n');
  cut('const still = useStill();', 'const [still, setStill] = useState(true);\n  useEffect(() => {\n    const m = matchMedia("(prefers-reduced-motion: reduce)"), tell = () => setStill(m.matches);\n    tell();\n    m.addEventListener("change", tell);\n    return () => m.removeEventListener("change", tell);\n  }, []);');
  cut('slides', 'items', true); cut('>{s}</div>', '><b>SLIDE</b></div>'); cut('items.map((s, i)', 'items.map((item, i)');
  cut('<Carousel label="Places to stay" autoplay={4200}>\n        <', '<Carousel items={["salt", "pine", "pier"]} label="Places to stay" autoplay={4200}>\n        <');
  cut(` *   <Carousel label="Places to stay" autoplay={4200}>
 *     <Photo /> <Photo /> <Photo />
 *   </Carousel>`, VUE ? ` *   <Carousel :items="photos" label="Places to stay" :autoplay="4200">
 *     <template #default="{ item }"><img :src="item.src" :alt="item.alt" /></template>
 *   </Carousel>` : ` *   <Carousel items={photos} label="Places to stay" autoplay={4200}>
 *     {#snippet slide(photo)}<img src={photo.src} alt={photo.alt} />{/snippet}
 *   </Carousel>`);
};
