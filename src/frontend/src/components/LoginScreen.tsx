import { Button } from "@/components/ui/button";
import { Loader2, ShoppingBag } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const CATEGORIES = [
  { emoji: "🍎", label: "Fruits" },
  { emoji: "🥦", label: "Veggies" },
  { emoji: "🐟", label: "Fish" },
  { emoji: "🍖", label: "Meat" },
  { emoji: "🛢", label: "Gas" },
];

export default function LoginScreen() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div className="app-container flex flex-col min-h-dvh">
      {/* Hero area */}
      <div className="hero-gradient flex-1 flex flex-col items-center justify-center px-6 pt-16 pb-8 relative overflow-hidden">
        {/* Decorative category emojis floating */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <span className="absolute top-8 left-6 text-4xl opacity-20 rotate-[-15deg]">
            🍎
          </span>
          <span className="absolute top-16 right-8 text-5xl opacity-15 rotate-12">
            🥦
          </span>
          <span className="absolute top-1/3 left-4 text-3xl opacity-20 rotate-6">
            🐟
          </span>
          <span className="absolute top-1/2 right-6 text-4xl opacity-15 rotate-[-8deg]">
            🍖
          </span>
          <span className="absolute bottom-1/3 left-10 text-5xl opacity-20 rotate-12">
            🛢
          </span>
          <span className="absolute bottom-16 right-10 text-3xl opacity-15 rotate-[-12deg]">
            🛒
          </span>
          <span className="absolute bottom-8 left-1/3 text-4xl opacity-20 rotate-8">
            🥕
          </span>
        </div>

        {/* Logo area */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-6 shadow-card">
            <ShoppingBag className="w-10 h-10 text-white" />
          </div>

          <h1 className="font-display text-4xl font-bold text-white leading-tight mb-1">
            Local Market
          </h1>
          <h1 className="font-display text-3xl font-bold text-market-saffron leading-tight mb-3">
            Nepal
          </h1>
          <p className="text-white/70 text-lg font-medium mb-2">
            लोकल मार्केट नेपाल
          </p>
          <p className="text-white/50 text-sm">आफ्नो बजार, आफ्नै हातमा</p>

          {/* Market image */}
          <div className="mt-8 w-full max-w-sm rounded-2xl overflow-hidden shadow-fab">
            <img
              src="/assets/generated/nepal-market-hero.dim_430x300.jpg"
              alt="Nepal Market"
              className="w-full h-44 object-cover"
            />
          </div>
        </div>
      </div>

      {/* Bottom section */}
      <div className="bg-background px-6 pt-8 pb-10 flex flex-col items-center gap-4">
        <div className="text-center mb-2">
          <h2 className="text-xl font-bold text-foreground">स्वागत छ! 🙏</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Buy &amp; sell fresh products from your local market
          </p>
        </div>

        <div className="flex gap-4 text-center mb-4">
          {CATEGORIES.map(({ emoji, label }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <span className="text-2xl">{emoji}</span>
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>

        <Button
          data-ocid="login.primary_button"
          onClick={login}
          disabled={isLoggingIn}
          size="lg"
          className="w-full max-w-xs rounded-full bg-market-green text-white hover:bg-market-green/90 font-semibold text-base shadow-fab"
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Logging in...
            </>
          ) : (
            "Login / Sign Up"
          )}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          Secure login using Internet Identity
        </p>
      </div>
    </div>
  );
}
