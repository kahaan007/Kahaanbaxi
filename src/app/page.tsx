import { ComingSoon } from "@/components/coming-soon/ComingSoon";
import { getContentSource } from "@/lib/content";
import { siteConfig } from "@/lib/site";

export default async function HomePage() {
  const reflections = await getContentSource().listReflections();
  const lines = reflections.map(({ id, text }) => ({ id, text }));
  return <ComingSoon launchAt={siteConfig.launchAt} ownerName={siteConfig.name} headlines={lines} />;
}
