import { queryOptions } from "@tanstack/react-query";

import { listCritters } from "@/api/generated/sdk.gen";
import { unwrap } from "@/api/unwrap";

export const crittersQuery = queryOptions({
  queryKey: ["critters"],
  queryFn: () => unwrap(listCritters({ throwOnError: true })),
  refetchInterval: 5000,
});
