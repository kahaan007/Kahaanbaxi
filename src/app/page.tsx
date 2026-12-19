import { ComingSoon } from "@/components/coming-soon/ComingSoon";
import { siteConfig } from "@/lib/site";

export default function HomePage() {
  return <ComingSoon launchAt={siteConfig.launchAt} ownerName={siteConfig.name} />;
}
