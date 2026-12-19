import { useMemo } from "react";
import { useGroceryStore } from "./store";
import type { PriceContext } from "./pricing";

export function usePriceContext(): PriceContext {
  const overrides = useGroceryStore((s) => s.overrides);
  const clippedPromoIds = useGroceryStore((s) => s.clippedPromoIds);
  const includeFar = useGroceryStore((s) => s.includeFar);
  const includeFarms = useGroceryStore((s) => s.includeFarms);
  const organicOnly = useGroceryStore((s) => s.organicOnly);
  return useMemo(
    () => ({
      overrides,
      clippedPromoIds,
      includeFar,
      includeFarms,
      organicOnly,
    }),
    [overrides, clippedPromoIds, includeFar, includeFarms, organicOnly],
  );
}
