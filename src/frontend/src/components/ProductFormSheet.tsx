import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Camera, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ProductCategory } from "../backend.d";
import type { Product } from "../backend.d";
import { useCreateProduct, useUpdateProduct } from "../hooks/useQueries";

const CATEGORIES = [
  { value: ProductCategory.fruits, label: "🍎 Fruits" },
  { value: ProductCategory.vegetables, label: "🥦 Vegetables" },
  { value: ProductCategory.fish, label: "🐟 Fish" },
  { value: ProductCategory.meat, label: "🍖 Meat / Mutton" },
  { value: ProductCategory.gas, label: "🛢 Gas" },
  { value: ProductCategory.other, label: "🛒 Other" },
];

interface Props {
  open: boolean;
  onClose: () => void;
  product?: Product | null;
  sellerName: string;
  sellerPhone: string;
  sellerLocation: string;
}

export default function ProductFormSheet({
  open,
  onClose,
  product,
  sellerName,
  sellerPhone,
  sellerLocation,
}: Props) {
  const isEdit = !!product;
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState<ProductCategory>(
    product?.category ?? ProductCategory.vegetables,
  );
  const [price, setPrice] = useState(product?.price ?? "");
  const [shopLocation, setShopLocation] = useState(
    product?.shopLocation ?? sellerLocation,
  );
  const [phone, setPhone] = useState(product?.sellerPhone ?? sellerPhone);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    product?.photo?.getDirectURL?.() || null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const isPending = createProduct.isPending || updateProduct.isPending;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
    }
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  const handleSubmit = async () => {
    if (!name.trim() || !price.trim()) {
      toast.error("Please fill product name and price");
      return;
    }
    try {
      const formData = {
        name: name.trim(),
        category,
        price: price.trim(),
        photoFile,
        existingPhotoUrl: product?.photo?.getDirectURL?.() ?? undefined,
        shopLocation: shopLocation.trim() || sellerLocation,
        sellerPhone: phone.trim() || sellerPhone,
        sellerName,
      };
      if (isEdit && product) {
        await updateProduct.mutateAsync({
          productId: product.id,
          data: formData,
        });
        toast.success("Product updated!");
      } else {
        await createProduct.mutateAsync(formData);
        toast.success("Product added!");
      }
      onClose();
    } catch {
      toast.error("Failed to save product. Please try again.");
    }
  };

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="bottom"
        className="h-[90dvh] rounded-t-2xl overflow-y-auto"
      >
        <SheetHeader className="pb-4">
          <SheetTitle>{isEdit ? "Edit Product" : "Add New Product"}</SheetTitle>
        </SheetHeader>

        <div className="space-y-4 pb-8">
          {/* Photo upload */}
          <button
            type="button"
            data-ocid="product.dropzone"
            onClick={triggerFileInput}
            onKeyDown={(e) => e.key === "Enter" && triggerFileInput()}
            className="w-full h-40 rounded-xl border-2 border-dashed border-border bg-muted flex items-center justify-center cursor-pointer overflow-hidden relative"
          >
            {photoPreview ? (
              <img
                src={photoPreview}
                alt="preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <Camera className="w-8 h-8" />
                <span className="text-sm">Tap to add photo</span>
              </div>
            )}
          </button>
          <input
            ref={fileInputRef}
            data-ocid="product.upload_button"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoChange}
          />

          <div className="space-y-1">
            <Label>Product Name / सामानको नाम *</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tomatoes, Rohu Fish"
              className="h-12"
            />
          </div>

          <div className="space-y-1">
            <Label>Category / वर्ग *</Label>
            <Select
              value={category}
              onValueChange={(v) => setCategory(v as ProductCategory)}
            >
              <SelectTrigger data-ocid="product.select" className="h-12">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label>Price / मूल्य *</Label>
            <Input
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 50/kg or Rs. 120"
              className="h-12"
            />
          </div>

          <div className="space-y-1">
            <Label>Shop Location / दुकानको ठेगाना</Label>
            <Input
              value={shopLocation}
              onChange={(e) => setShopLocation(e.target.value)}
              placeholder="e.g. Asan, Kathmandu"
              className="h-12"
            />
          </div>

          <div className="space-y-1">
            <Label>Phone Number / फोन</Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9841000000"
              type="tel"
              className="h-12"
            />
          </div>

          <Button
            data-ocid="product.submit_button"
            onClick={handleSubmit}
            disabled={isPending}
            className="w-full h-12 rounded-full bg-market-green hover:bg-market-green/90 font-semibold"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
              </>
            ) : isEdit ? (
              "Update Product"
            ) : (
              "Add Product"
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
