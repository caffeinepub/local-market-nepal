import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { BarChart2, Home, LogOut, Search, User, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ProductCategory } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetAllProducts, useSearchProducts } from "../hooks/useQueries";
import AppMenu from "./AppMenu";
import CategoryPriceSheet from "./CategoryPriceSheet";
import ProductCard from "./ProductCard";

const CATEGORIES = [
  { value: "all", label: "All", emoji: "🛒" },
  { value: ProductCategory.fruits, label: "Fruits", emoji: "🍎" },
  { value: ProductCategory.vegetables, label: "Veggies", emoji: "🥦" },
  { value: ProductCategory.fish, label: "Fish", emoji: "🐟" },
  { value: ProductCategory.meat, label: "Meat", emoji: "🍖" },
  { value: ProductCategory.gas, label: "Gas", emoji: "🛢" },
  { value: ProductCategory.other, label: "Other", emoji: "📦" },
];

type BottomTab = "home" | "search" | "compare" | "profile";

export default function BuyerView() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [bottomTab, setBottomTab] = useState<BottomTab>("home");
  const [categorySheet, setCategorySheet] = useState<string | null>(null);

  const { clear } = useInternetIdentity();
  const qc = useQueryClient();

  const { data: allProducts, isLoading } = useGetAllProducts();
  const { data: searchResults, isLoading: isSearching } = useSearchProducts(
    showSearch ? searchQuery : "",
  );

  const filteredProducts = useMemo(() => {
    const base =
      showSearch && searchQuery.trim()
        ? (searchResults ?? [])
        : (allProducts ?? []);
    if (activeCategory === "all") return base;
    return base.filter((p) => p.category === activeCategory);
  }, [allProducts, searchResults, activeCategory, showSearch, searchQuery]);

  const handleLogout = async () => {
    await clear();
    qc.clear();
  };

  return (
    <div className="app-container flex flex-col min-h-dvh bg-background">
      {/* Top Bar */}
      <header className="hero-gradient px-4 pt-12 pb-3 sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold text-white leading-tight">
              Local Market
            </h1>
            <p className="text-white/60 text-xs">किन्ने वाला / Buyer</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowSearch((v) => !v)}
              className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
            >
              {showSearch ? (
                <X className="w-5 h-5 text-white" />
              ) : (
                <Search className="w-5 h-5 text-white" />
              )}
            </button>
            <button
              type="button"
              data-ocid="nav.logout_button"
              onClick={handleLogout}
              title="Logout"
              className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
            >
              <LogOut className="w-5 h-5 text-white" />
            </button>
            <AppMenu onCategoryFilter={(cat) => setCategorySheet(cat)} />
          </div>
        </div>

        {/* Search bar */}
        {showSearch && (
          <div className="mt-3 animate-slide-up">
            <Input
              data-ocid="product.search_input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products... / खोज्नुहोस्"
              className="bg-white/20 border-white/30 text-white placeholder:text-white/50 h-10"
              autoFocus
            />
          </div>
        )}

        {/* Category tabs */}
        <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat.value}
              data-ocid="category.tab"
              onClick={() => setActiveCategory(cat.value)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeCategory === cat.value
                  ? "bg-market-saffron text-white"
                  : "bg-white/20 text-white/80 hover:bg-white/30"
              }`}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
        {isLoading || isSearching ? (
          <div
            data-ocid="product.loading_state"
            className="grid grid-cols-2 gap-3"
          >
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="rounded-2xl overflow-hidden">
                <Skeleton className="h-36 w-full" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div
            data-ocid="product.empty_state"
            className="flex flex-col items-center justify-center py-20 text-muted-foreground"
          >
            <span className="text-6xl mb-4">🛒</span>
            <p className="font-semibold text-base text-foreground">
              No products found
            </p>
            <p className="text-sm mt-1">सामान भेटिएन</p>
          </div>
        ) : (
          <>
            <p className="text-xs text-muted-foreground mb-3">
              {filteredProducts.length} product
              {filteredProducts.length !== 1 ? "s" : ""} available
            </p>
            <div className="grid grid-cols-2 gap-3">
              {filteredProducts.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i + 1} />
              ))}
            </div>

            {/* Price compare section when category selected */}
            {activeCategory !== "all" && filteredProducts.length > 1 && (
              <div className="mt-6">
                <h2 className="font-bold text-base mb-3">
                  💰 Price Comparison
                </h2>
                <div className="space-y-2">
                  {[...filteredProducts]
                    .sort((a, b) => {
                      const pa = Number.parseFloat(
                        a.price.replace(/[^0-9.]/g, ""),
                      );
                      const pb = Number.parseFloat(
                        b.price.replace(/[^0-9.]/g, ""),
                      );
                      return pa - pb;
                    })
                    .map((p, i) => (
                      <div
                        key={p.id}
                        className={`flex items-center gap-3 p-3 rounded-xl border ${
                          i === 0
                            ? "bg-market-green-light border-market-green/30"
                            : "bg-card border-border"
                        }`}
                      >
                        <span className="text-sm font-bold text-muted-foreground w-5">
                          {i + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">
                            {p.name}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {p.shopLocation}
                          </p>
                        </div>
                        <span
                          className={`font-bold text-sm ${
                            i === 0
                              ? "text-market-green"
                              : "text-market-saffron"
                          }`}
                        >
                          Rs. {p.price}
                        </span>
                        {i === 0 && (
                          <span className="text-xs bg-market-green text-white px-1.5 py-0.5 rounded-full">
                            Best
                          </span>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-card border-t border-border bottom-nav z-40">
        <div className="flex">
          {[
            {
              tab: "home" as BottomTab,
              icon: Home,
              label: "Home",
              ocid: "nav.home_tab",
            },
            {
              tab: "search" as BottomTab,
              icon: Search,
              label: "Search",
              ocid: "nav.search_tab",
            },
            {
              tab: "compare" as BottomTab,
              icon: BarChart2,
              label: "Compare",
              ocid: "nav.compare_tab",
            },
            {
              tab: "profile" as BottomTab,
              icon: User,
              label: "Profile",
              ocid: "nav.profile_tab",
            },
          ].map(({ tab, icon: Icon, label, ocid }) => (
            <button
              type="button"
              key={tab}
              data-ocid={ocid}
              onClick={() => {
                setBottomTab(tab);
                if (tab === "search") setShowSearch(true);
                if (tab === "compare" && activeCategory !== "all") {
                  setCategorySheet(activeCategory);
                }
              }}
              className={`flex-1 flex flex-col items-center gap-1 py-3 transition-colors ${
                bottomTab === tab
                  ? "text-market-green"
                  : "text-muted-foreground"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px]">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Category price sheet */}
      <CategoryPriceSheet
        open={categorySheet !== null}
        onClose={() => setCategorySheet(null)}
        category={categorySheet}
      />
    </div>
  );
}
