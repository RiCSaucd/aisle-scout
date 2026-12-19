import assert from "node:assert/strict";
import test from "node:test";
import { activePromotions, EXAMPLE_PROMOTIONS, isPromoActive } from "./promotions.ts";

test("sample circular never enters the current offer catalog", () => {
  assert.ok(EXAMPLE_PROMOTIONS.length > 0);
  assert.deepEqual(activePromotions(new Date("2026-09-07T16:00:00Z")), []);
  assert.deepEqual(activePromotions(new Date("2026-12-19T21:00:00Z")), []);
});

test("real dates include the whole final St. Augustine calendar day", () => {
  const [example] = EXAMPLE_PROMOTIONS;
  assert.ok(example);
  const offer = { ...example, startsOn: "2026-12-16", endsOn: "2026-12-19" };
  assert.equal(isPromoActive(offer, new Date("2026-12-16T04:59:59Z")), false);
  assert.equal(isPromoActive(offer, new Date("2026-12-16T05:00:00Z")), true);
  assert.equal(isPromoActive(offer, new Date("2026-12-20T04:59:59Z")), true);
  assert.equal(isPromoActive(offer, new Date("2026-12-20T05:00:00Z")), false);
  assert.equal(isPromoActive({ ...offer, endsOn: "" }, new Date("2026-12-19T18:00:00Z")), false);
});
