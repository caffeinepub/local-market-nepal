import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { UserRole } from "./backend.d";
import BuyerView from "./components/BuyerView";
import LoginScreen from "./components/LoginScreen";
import RoleSelection from "./components/RoleSelection";
import SellerView from "./components/SellerView";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "./hooks/useQueries";

function LoadingScreen() {
  return (
    <div className="app-container flex flex-col min-h-dvh">
      <div className="hero-gradient px-4 pt-12 pb-6">
        <Skeleton className="h-7 w-40 bg-white/20 mb-2" />
        <Skeleton className="h-4 w-24 bg-white/10" />
      </div>
      <div className="p-4 space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched: profileFetched,
  } = useGetCallerUserProfile();

  if (isInitializing || (isAuthenticated && profileLoading)) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <Toaster />
      </>
    );
  }

  if (profileFetched && !userProfile) {
    return (
      <>
        <RoleSelection />
        <Toaster />
      </>
    );
  }

  if (!profileFetched) {
    return <LoadingScreen />;
  }

  return (
    <>
      {userProfile?.role === UserRole.seller ? (
        <SellerView userProfile={userProfile} />
      ) : (
        <BuyerView />
      )}
      <Toaster />
    </>
  );
}
