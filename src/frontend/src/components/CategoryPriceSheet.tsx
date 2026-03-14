import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Phone } from "lucide-react";
import type { ProductCategory } from "../backend.d";
import { useGetProductsByCategory } from "../hooks/useQueries";

const categoryLabels: Record<string, { label: string; emoji: string }> = {
  fruits: { label: "Fruits", emoji: "🍎" },
  vegetables: { label: "Vegetables", emoji: "🥦" },
  fish: { label: "Fish", emoji: "🐟" },
  meat: { label: "Meat & Fish", emoji: "🍖" },
  gas: { label: "Gas", emoji: "🛢" },
  other: { label: "Other", emoji: "🛒" },
};

interface Props {
  open: boolean;
  onClose: () => void;
  category: string | null;
}

export default function CategoryPriceSheet({ open, onClose, category }: Props) {
  const cat = category as ProductCategory | null;
  const { data: products, isLoading } = useGetProductsByCategory(cat);

  const sorted = products
    ? [...products].sort((a, b) => {
        const pa = Number.parseFloat(a.price.replace(/[^0-9.]/g, ""));
        const pb = Number.parseFloat(b.price.replace(/[^0-9.]/g, ""));
        return pa - pb;
      })
    : [];

  const catInfo = category ? categoryLabels[category] : null;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="bottom"
        className="h-[80dvh] rounded-t-2xl overflow-y-auto"
      >
        <SheetHeader className="pb-4">
          <SheetTitle>
            {catInfo ? `${catInfo.emoji} ${catInfo.label} Prices` : "Prices"}
          </SheetTitle>
        </SheetHeader>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <span className="text-5xl mb-3">{catInfo?.emoji ?? "📦"}</span>
            <p className="font-medium">No products found</p>
            <p className="text-sm">Check back later</p>
          </div>
        ) : (
          <div className="space-y-3 pb-8">
            <p className="text-sm text-muted-foreground">
              {sorted.length} sellers • sorted by price
            </p>
            {sorted.map((product, i) => (
              <div
                key={product.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border"
              >
                <div className="w-10 h-10 rounded-lg bg-market-green-light flex items-center justify-center text-xl flex-shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm line-clamp-1">
                    {product.name}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3" />
                    <span className="line-clamp-1">{product.shopLocation}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-market-saffron">
                    Rs. {product.price}
                  </p>
                  <a
                    href={`tel:${product.sellerPhone}`}
                    className="text-xs text-market-green flex items-center gap-0.5 justify-end mt-0.5"
                  >
                    <Phone className="w-3 h-3" /> Call
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
