import { ArrowRightLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SwapDirectionButtonProps {
  onClick: () => void;
  label: string;
}

export function SwapDirectionButton({ onClick, label }: SwapDirectionButtonProps) {
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={onClick}
      className="border-zinc-700 text-zinc-300 hover:text-white hover:border-violet-500 gap-2"
    >
      <ArrowRightLeft className="size-4" />
      {label}
    </Button>
  );
}
