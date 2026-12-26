import { collectionRoute } from "@/components/feed/Collection";
import { CATEGORIES, COMPONENT_TYPES, INDUSTRIES, LIFESTYLE, PLATFORMS, STYLES } from "@/lib/taxonomy";

const route = collectionRoute("looks", (t) => [
  { param: "platform", label: t.filters.platform, options: PLATFORMS },
  { param: "category", label: t.filters.type, options: CATEGORIES },
  { param: "component", label: t.filters.component, options: COMPONENT_TYPES },
  { param: "industry", label: t.filters.industry, options: INDUSTRIES },
  { param: "style", label: t.filters.style, options: STYLES },
  { param: "life", label: t.filters.life, options: LIFESTYLE },
]);

export const generateMetadata = route.generateMetadata;
export default route.Page;
