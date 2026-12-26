import { collectionRoute } from "@/components/feed/Collection";
import { CATEGORIES, COMPONENT_TYPES, INDUSTRIES, LOOKS, PLATFORMS, STYLES } from "@/lib/taxonomy";

const route = collectionRoute("lifestyle", (t) => [
  { param: "platform", label: t.filters.platform, options: PLATFORMS },
  { param: "category", label: t.filters.type, options: CATEGORIES },
  { param: "component", label: t.filters.component, options: COMPONENT_TYPES },
  { param: "industry", label: t.filters.industry, options: INDUSTRIES },
  { param: "style", label: t.filters.style, options: STYLES },
  { param: "look", label: t.filters.look, options: LOOKS },
]);

export const generateMetadata = route.generateMetadata;
export default route.Page;
