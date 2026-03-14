import { Button } from "@/components/ui/button";
import { MapPin, Phone } from "lucide-react";
import type { Product } from "../backend.d";
import { ProductCategory } from "../backend.d";

const categoryEmoji: Record<ProductCategory, string> = {
  [ProductCategory.fruits]: "🍎",
  [ProductCategory.vegetables]: "🥦",
  [ProductCategory.fish]: "🐟",
  [ProductCategory.meat]: "🍖",
  [ProductCategory.gas]: "🛢",
  [ProductCategory.other]: "🛒",
};

const categoryPlaceholderBg: Record<ProductCategory, string> = {
  [ProductCategory.fruits]: "bg-red-50",
  [ProductCategory.vegetables]: "bg-green-50",
  [ProductCategory.fish]: "bg-blue-50",
  [ProductCategory.meat]: "bg-orange-50",
  [ProductCategory.gas]: "bg-gray-50",
  [ProductCategory.other]: "bg-purple-50",
};

interface Props {
  product: Product;
  index: number;
  showActions?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function ProductCard({
  product,
  index,
  showActions,
  onEdit,
  onDelete,
}: Props) {
  const photoUrl = product.photo?.getDirectURL?.();
  const hasPhoto = photoUrl && photoUrl.length > 0;

  return (
    <div
      data-ocid={`product.item.${index}`}
      className="bg-card rounded-2xl overflow-hidden shadow-card border border-border animate-fade-in"
    >
      {/* Photo */}
      <div className="relative">
        {hasPhoto ? (
          <img
            src={photoUrl}
            alt={product.name}
            className="product-img"
            loading="lazy"
          />
        ) : (
          <div
            className={`product-img flex items-center justify-center text-5xl ${categoryPlaceholderBg[product.category]}`}
          >
            {categoryEmoji[product.category]}
          </div>
        )}
        {/* Category badge */}
        <span className="absolute top-2 left-2 bg-black/50 text-white text-xs rounded-full px-2 py-0.5 backdrop-blur-sm">
          {categoryEmoji[product.category]}
        </span>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="font-semibold text-sm text-foreground line-clamp-1 mb-1">
          {product.name}
        </h3>
        <p className="text-market-saffron font-bold text-base mb-2">
          Rs. {product.price}
        </p>

        <div className="flex items-center gap-1 text-muted-foreground text-xs mb-1">
          <MapPin className="w-3 h-3 flex-shrink-0" />
          <span className="line-clamp-1">{product.shopLocation}</span>
        </div>

        {product.sellerPhone && (
          <div className="flex items-center gap-1 text-xs mb-1">
            <Phone className="w-3 h-3 flex-shrink-0 text-market-green" />
            <span className="text-market-green font-medium">
              {product.sellerPhone}
            </span>
          </div>
        )}

        <p className="text-xs text-muted-foreground line-clamp-1 mb-3">
          {product.sellerName}
        </p>

        {showActions ? (
          <div className="flex gap-2">
            <Button
              data-ocid={`product.edit_button.${index}`}
              variant="outline"
              size="sm"
              className="flex-1 h-8 text-xs"
              onClick={onEdit}
            >
              Edit
            </Button>
            <Button
              data-ocid={`product.delete_button.${index}`}
              variant="destructive"
              size="sm"
              className="flex-1 h-8 text-xs"
              onClick={onDelete}
            >
              Delete
            </Button>
          </div>
        ) : (
          <a href={`tel:${product.sellerPhone}`}>
            <Button
              size="sm"
              className="w-full h-8 text-xs bg-market-green hover:bg-market-green/90"
            >
              <Phone className="w-3 h-3 mr-1" /> सम्पर्क / Contact
            </Button>
          </a>
        )}
      </div>
    </div>
  );
}
