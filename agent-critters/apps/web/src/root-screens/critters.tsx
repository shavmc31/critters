import type { RootScreens, StarterScreenProps } from "@/root-screens";
import { plainRootScreens } from "@/root-screens";

import { CritterDashboard } from "@/components/critter-dashboard";

const Starter = ({ appName }: StarterScreenProps) => (
  <CritterDashboard appName={appName} />
);

export default { ...plainRootScreens, Starter } satisfies RootScreens;
