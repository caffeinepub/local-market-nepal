import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, Loader2, ShoppingBag, Store } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRole } from "../backend.d";
import { useSaveUserProfile } from "../hooks/useQueries";

export default function RoleSelection() {
  const [step, setStep] = useState<"role" | "sellerDetails">("role");
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [name, setName] = useState("");
  const [shopName, setShopName] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");

  const saveProfile = useSaveUserProfile();

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setStep("sellerDetails");
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (selectedRole === UserRole.seller) {
      if (!shopName.trim() || !location.trim() || !phone.trim()) {
        toast.error("Please fill all seller details");
        return;
      }
    }
    try {
      await saveProfile.mutateAsync({
        name: name.trim(),
        role: selectedRole!,
        shopName:
          selectedRole === UserRole.seller ? shopName.trim() : undefined,
        location:
          selectedRole === UserRole.seller ? location.trim() : undefined,
        phone: selectedRole === UserRole.seller ? phone.trim() : undefined,
      });
      toast.success("Profile saved!");
    } catch {
      toast.error("Failed to save profile. Please try again.");
    }
  };

  if (step === "role") {
    return (
      <div className="app-container flex flex-col min-h-dvh bg-background">
        <div className="hero-gradient px-6 pt-12 pb-8 text-center">
          <h1 className="font-display text-3xl font-bold text-white">
            Welcome!
          </h1>
          <p className="text-white/70 mt-2">
            Choose how you want to use the app
          </p>
          <p className="text-white/50 text-sm mt-1">तपाईं को हुनुहुन्छ?</p>
        </div>

        <div className="flex-1 px-6 pt-8 flex flex-col gap-4">
          {/* Buyer */}
          <button
            type="button"
            data-ocid="role.buyer_button"
            onClick={() => handleRoleSelect(UserRole.buyer)}
            className="w-full p-6 rounded-2xl border-2 border-market-green bg-market-green/5 flex items-center gap-4 hover:bg-market-green/10 transition-colors text-left"
          >
            <div className="w-14 h-14 rounded-xl bg-market-green flex items-center justify-center flex-shrink-0">
              <ShoppingBag className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="font-bold text-lg text-foreground">Buyer</p>
              <p className="text-market-green font-medium">किन्ने वाला</p>
              <p className="text-muted-foreground text-sm mt-1">
                Browse &amp; buy fresh products
              </p>
            </div>
            <ArrowRight className="ml-auto text-market-green" />
          </button>

          {/* Seller */}
          <button
            type="button"
            data-ocid="role.seller_button"
            onClick={() => handleRoleSelect(UserRole.seller)}
            className="w-full p-6 rounded-2xl border-2 border-market-saffron bg-market-saffron/5 flex items-center gap-4 hover:bg-market-saffron/10 transition-colors text-left"
          >
            <div className="w-14 h-14 rounded-xl bg-market-saffron flex items-center justify-center flex-shrink-0">
              <Store className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="font-bold text-lg text-foreground">Seller</p>
              <p className="text-market-saffron font-medium">
                बेच्ने वाला / Dukandar
              </p>
              <p className="text-muted-foreground text-sm mt-1">
                List &amp; sell your products
              </p>
            </div>
            <ArrowRight className="ml-auto text-market-saffron" />
          </button>
        </div>
      </div>
    );
  }

  // Details step
  return (
    <div className="app-container flex flex-col min-h-dvh bg-background">
      <div className="hero-gradient px-6 pt-12 pb-8">
        <button
          type="button"
          onClick={() => setStep("role")}
          className="text-white/70 text-sm mb-4 flex items-center gap-1"
        >
          ← Back
        </button>
        <h1 className="font-display text-2xl font-bold text-white">
          {selectedRole === UserRole.seller ? "Seller Details" : "Your Details"}
        </h1>
        <p className="text-white/70 mt-1 text-sm">
          {selectedRole === UserRole.seller
            ? "दुकान विवरण भर्नुहोस्"
            : "आफ्नो नाम दिनुहोस्"}
        </p>
      </div>

      <div className="flex-1 px-6 pt-6 pb-10 flex flex-col gap-4">
        <div className="space-y-1">
          <Label htmlFor="name">Your Name / नाम *</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ram Bahadur"
            className="h-12"
          />
        </div>

        {selectedRole === UserRole.seller && (
          <>
            <div className="space-y-1">
              <Label htmlFor="shopName">Shop Name / दुकानको नाम *</Label>
              <Input
                id="shopName"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Ram Kirtan Tarkari Pasal"
                className="h-12"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="location">Shop Location / ठेगाना *</Label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Asan, Kathmandu"
                className="h-12"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="phone">Phone Number / फोन *</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9841000000"
                type="tel"
                className="h-12"
              />
            </div>
          </>
        )}

        <Button
          onClick={handleSubmit}
          disabled={saveProfile.isPending}
          className="w-full h-12 rounded-full mt-4 bg-market-green hover:bg-market-green/90 font-semibold text-base"
        >
          {saveProfile.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            "Continue →"
          )}
        </Button>
      </div>
    </div>
  );
}
