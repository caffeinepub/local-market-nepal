import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Package, Phone, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Product, UserProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useDeleteProduct, useGetAllProducts } from "../hooks/useQueries";
import AppMenu from "./AppMenu";
import CategoryPriceSheet from "./CategoryPriceSheet";
import ProductCard from "./ProductCard";
import ProductFormSheet from "./ProductFormSheet";

interface Props {
  userProfile: UserProfile;
}

export default function SellerView({ userProfile }: Props) {
  const { identity, clear } = useInternetIdentity();
  const qc = useQueryClient();
  const { data: allProducts, isLoading } = useGetAllProducts();
  const deleteProduct = useDeleteProduct();

  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [categorySheet, setCategorySheet] = useState<string | null>(null);

  const myProducts = useMemo(() => {
    if (!allProducts || !identity) return [];
    return allProducts.filter(
      (p) => p.sellerId.toString() === identity.getPrincipal().toString(),
    );
  }, [allProducts, identity]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProduct.mutateAsync(deleteTarget);
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete product");
    }
    setDeleteTarget(null);
  };

  const handleLogout = async () => {
    await clear();
    qc.clear();
  };

  return (
    <div className="app-container flex flex-col min-h-dvh bg-background">
      {/* Header */}
      <header className="hero-gradient px-4 pt-12 pb-4 sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-xl font-bold text-white">
              {userProfile.shopName ?? userProfile.name}
            </h1>
            <p className="text-white/70 text-xs flex items-center gap-1.5 mt-0.5">
              <span>{userProfile.location}</span>
              {userProfile.phone && (
                <>
                  <span className="text-white/40">•</span>
                  <Phone className="w-3 h-3" />
                  <span className="font-medium text-white/90">
                    {userProfile.phone}
                  </span>
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-1">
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
      </header>

      {/* Content */}
      <main className="flex-1 px-4 pt-4 pb-28 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-base">
            My Products
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({myProducts.length})
            </span>
          </h2>
          <span className="text-xs text-muted-foreground">आफ्नो सामान</span>
        </div>

        {isLoading ? (
          <div
            data-ocid="product.loading_state"
            className="grid grid-cols-2 gap-3"
          >
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-2xl overflow-hidden">
                <Skeleton className="h-36 w-full" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-8 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : myProducts.length === 0 ? (
          <div
            data-ocid="product.empty_state"
            className="flex flex-col items-center justify-center py-16 text-muted-foreground"
          >
            <Package className="w-16 h-16 mb-4 text-muted-foreground/30" />
            <p className="font-semibold text-base text-foreground">
              No products yet
            </p>
            <p className="text-sm mt-1 mb-6">Tap + to add your first product</p>
            <button
              type="button"
              onClick={() => {
                setEditProduct(null);
                setShowForm(true);
              }}
              className="px-6 py-3 rounded-full bg-market-green text-white font-semibold text-sm"
            >
              Add First Product
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {myProducts.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                index={i + 1}
                showActions
                onEdit={() => {
                  setEditProduct(product);
                  setShowForm(true);
                }}
                onDelete={() => setDeleteTarget(product.id)}
              />
            ))}
          </div>
        )}
      </main>

      {/* FAB */}
      <button
        type="button"
        data-ocid="product.add_button"
        onClick={() => {
          setEditProduct(null);
          setShowForm(true);
        }}
        className="fab w-14 h-14 rounded-full bg-market-green shadow-fab flex items-center justify-center text-white hover:bg-market-green/90 transition-colors"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Product Form Sheet */}
      <ProductFormSheet
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setEditProduct(null);
        }}
        product={editProduct}
        sellerName={userProfile.name}
        sellerPhone={userProfile.phone ?? ""}
        sellerLocation={userProfile.location ?? ""}
      />

      {/* Delete Dialog */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent data-ocid="product.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product?</AlertDialogTitle>
            <AlertDialogDescription>
              This product will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="product.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="product.confirm_button"
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Category price sheet */}
      <CategoryPriceSheet
        open={categorySheet !== null}
        onClose={() => setCategorySheet(null)}
        category={categorySheet}
      />
    </div>
  );
}
