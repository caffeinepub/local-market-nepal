import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, MoreVertical, Settings } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface Props {
  onCategoryFilter?: (category: string) => void;
}

export default function AppMenu({ onCategoryFilter }: Props) {
  const { clear } = useInternetIdentity();
  const qc = useQueryClient();

  const handleLogout = async () => {
    await clear();
    qc.clear();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-ocid="menu.dropdown_menu"
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
        >
          <MoreVertical className="w-5 h-5 text-white" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={() => onCategoryFilter?.("fruits")}>
          🍎 Fruits Price
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onCategoryFilter?.("vegetables")}>
          🥦 Vegetable Price
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onCategoryFilter?.("meat")}>
          🍖 Meat &amp; Fish Price
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onCategoryFilter?.("gas")}>
          🛢 Gas Price
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Settings className="w-4 h-4 mr-2" /> Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="text-destructive">
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
