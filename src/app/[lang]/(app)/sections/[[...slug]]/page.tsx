import { collectionRoute } from "@/components/feed/Collection";
import { INDUSTRIES, LOOKS, STYLES, TECHNOLOGIES } from "@/lib/taxonomy";

const route = collectionRoute("sections", (t) => [
  { param: "industry", label: t.filters.industry, options: INDUSTRIES },
  { param: "style", label: t.filters.style, options: STYLES },
  { param: "look", label: t.filters.look, options: LOOKS },
  { param: "tech", label: t.filters.framework, options: TECHNOLOGIES },
]);

export const generateMetadata = route.generateMetadata;
export default route.Page;
