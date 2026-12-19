import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Leaf, Refrigerator, ScanBarcode, Ticket, TriangleAlert, Truck } from "lucide-react";
import { PRODUCT_MAP } from "@/lib/grocery/catalog";
import { catalogForPrefs } from "@/lib/grocery/organic";
import { activePromotions } from "@/lib/grocery/promotions";
import { expiryStatus } from "@/lib/grocery/shelf-life";
import { cheapestStore, winCounts } from "@/lib/grocery/pricing";
import { formatMoney } from "@/lib/grocery/format";
import { STORE_MAP } from "@/lib/grocery/stores";
import { useGroceryStore } from "@/lib/grocery/store";
import { usePriceContext } from "@/lib/grocery/hooks";
import { allPlans } from "@/lib/grocery/optimizer";
import { MARKET_ZIP } from "@/lib/grocery/types";
import { LIVE_APP_URL, useShowLiveAppLink } from "@/lib/native";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DietBar } from "@/components/grocery/diet-bar";
import { ProductSearch } from "@/components/grocery/product-search";
import { ProductSheet } from "@/components/grocery/product-sheet";
import { StockStrip } from "@/components/grocery/stock-strip";
import { StoreStrip } from "@/components/grocery/store-strip";
import { LiveListings } from "@/components/grocery/live-listings";
import { ProductTile } from "@/components/grocery/product-tile";

export const Route = createFileRoute("/")({ component: Home });

const FEATURED = [
  "strawberries",
  "bananas",
  "avocados",
  "eggs",
  "chicken-breast",
  "whole-milk",
  "shampoo",
  "beer-12",
];

function Home() {
  const ctx = usePriceContext();
  const showLiveLink = useShowLiveAppLink();
  const inventory = useGroceryStore((s) => s.inventory);
  const list = useGroceryStore((s) => s.list);
  const watched = useGroceryStore((s) => s.watched);
  const [openId, setOpenId] = useState<string | null>(null);

  const wins = useMemo(() => winCounts(ctx), [ctx]);
  const winLeader = (Object.entries(wins) as [keyof typeof wins, number][]).sort(
    (a, b) => b[1] - a[1],
  )[0];
  const plans = useMemo(() => allPlans(list, ctx), [list, ctx]);
  const bestPlan = plans[0];

  const alerts = inventory.filter((i) => {
    const exp = expiryStatus(i.expiresOn);
    const low = i.qty <= i.lowAt;
    return exp !== "ok" || low;
  });

  const produceItems = catalogForPrefs(!!ctx.organicOnly).filter((p) => p.category === "produce");
  const produceWins = produceItems.reduce((n, p) => {
    const best = cheapestStore(p.id, 1, ctx);
    return n + (best?.storeId === "aldi" ? 1 : 0);
  }, 0);

  const current = activePromotions(ctx.now);
  const bogoCount = current.filter((p) => p.kind === "bogo" && p.storeId === "publix").length;

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground">
          {MARKET_ZIP} · St. Augustine Beach
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Groceries, priced for the beach.
        </h1>
        <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
          Build a grocery list and compare estimated prices around 32080. Confirm prices in store.
        </p>
        {showLiveLink ? (
          <a
            href={LIVE_APP_URL}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Open the live app
            <ArrowRight className="size-4" />
          </a>
        ) : null}
        <ProductSearch onPick={setOpenId} />
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild>
            <Link to="/scan">
              <ScanBarcode className="size-4" />
              Scan a shelf tag
            </Link>
          </Button>
          <Button variant="outline" asChild className="w-full sm:w-auto">
            <Link to="/ship">
              <Truck className="size-4" />
              Ship groceries
            </Link>
          </Button>
          <Button variant="outline" asChild className="w-full sm:w-auto">
            <Link to="/house">
              <Refrigerator className="size-4" />
              House fridge
            </Link>
          </Button>
          <Button variant="outline" asChild className="w-full sm:w-auto">
            <Link to="/list" hash="blend">
              Paste a grocery list
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </header>

      <DietBar />
      <StockStrip />
      <LiveListings ctx={ctx} onOpen={setOpenId} />

      <section className="grid gap-3 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Cheapest on</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-medium tabular-nums">{winLeader?.[1] ?? 0}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              items at {winLeader ? STORE_MAP[winLeader[0]].short : "—"} of {catalogForPrefs(!!ctx.organicOnly).length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Aldi produce</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-medium tabular-nums">{produceWins}</p>
            <p className="mt-1 text-sm text-muted-foreground">of {produceItems.length} produce items compared</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Publix BOGOs</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-medium tabular-nums">{bogoCount}</p>
            <p className="mt-1 text-sm text-muted-foreground">verified active offers</p>
          </CardContent>
        </Card>
      </section>

      {bestPlan && list.some((i) => !i.checked) ? (
        <Card className="border-primary/20 bg-best-fill/40">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Your list, optimized</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">{bestPlan.label}</p>
            </div>
            <Badge variant="best">{formatMoney(bestPlan.total)}</Badge>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {bestPlan.vsMostExpensive > 0
                ? `Saves ${formatMoney(bestPlan.vsMostExpensive)} versus shopping full price at the most expensive store.`
                : "No price difference found for this list."}
              {bestPlan.receivedExtra > 0
                ? ` BOGO extras: ${bestPlan.receivedExtra} free units.`
                : ""}
            </p>
            <Button asChild>
              <Link to="/list">
                Open list
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold">This week’s aisle</h2>
            <p className="text-sm text-muted-foreground">Tap a photo for every store. Plus adds it to your list.</p>
          </div>
          <Button variant="ghost" asChild>
            <Link to="/prices">All prices</Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {FEATURED.map((id) => (
            <ProductTile key={id} productId={id} ctx={ctx} onOpen={setOpenId} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Ticket className="size-4 text-primary" />
            <CardTitle>Current offers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {current.length === 0 && (
              <p className="text-sm text-muted-foreground">No verified current offers.</p>
            )}
            {current.filter((p) => watched.includes(p.productId))
              .concat(current.filter((p) => !watched.includes(p.productId)))
              .slice(0, 6)
              .map((promo) => {
              const product = PRODUCT_MAP[promo.productId];
              const watching = watched.includes(promo.productId);
              return (
                <button
                  key={promo.id}
                  type="button"
                  className="flex w-full items-start justify-between gap-3 rounded-lg px-1 py-1 text-left hover:bg-muted/50"
                  onClick={() => setOpenId(promo.productId)}
                >
                  <div>
                    <div className="text-sm font-medium">{product?.name}</div>
                    <div className="text-xs text-muted-foreground">{promo.details}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant="deal">{promo.label}</Badge>
                    {watching ? <Badge variant="warn">Watching</Badge> : null}
                  </div>
                </button>
              );
            })}
            <Button variant="outline" asChild className="w-full">
              <Link to="/deals">All deals</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Leaf className="size-4 text-primary" />
            <CardTitle>Pantry watch</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {alerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing running low.</p>
            ) : (
              alerts.slice(0, 6).map((item) => {
                const product = PRODUCT_MAP[item.productId];
                const exp = expiryStatus(item.expiresOn);
                const dated = exp !== "ok";
                return (
                  <div key={item.id} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {dated ? <TriangleAlert className="size-4 text-warn" /> : null}
                      <div>
                        <div className="text-sm font-medium">{product?.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {item.qty} left
                          {item.expiresOn ? ` · use by ${item.expiresOn.slice(5)}` : ""}
                        </div>
                      </div>
                    </div>
                    <Badge variant={dated ? "warn" : "secondary"}>
                      {exp === "expired" ? "Past date" : dated ? "Use soon" : "Low"}
                    </Badge>
                  </div>
                );
              })
            )}
            <Button variant="outline" asChild className="w-full">
              <Link to="/pantry">Open pantry</Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      <StoreStrip />

      <ProductSheet
        productId={openId}
        ctx={ctx}
        open={!!openId}
        onOpenChange={(o) => {
          if (!o) setOpenId(null);
        }}
      />
    </div>
  );
}
