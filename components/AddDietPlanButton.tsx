"use client";

import { useState } from "react";
import { PencilIcon, PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import CreateDietPlanForm from "./CreateDietPlanForm";

interface AddDietPlanButtonProps {
  initialData?: any;          // Data passed down when clicking Edit
  onSuccess?: () => void;     // Callback to refresh dashboard items
  mode?: "create" | "edit";
}

export function AddDietPlanButton({ initialData, onSuccess, mode = "create" }: AddDietPlanButtonProps) {
  const [open, setOpen] = useState(false);

  const handleFormSuccess = () => {
    setOpen(false); // Close dialog modal window safely
    onSuccess?.();  // Refresh dashboard parent view
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {mode === "edit" ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full sm:w-auto text-blue-600 border-blue-200 hover:bg-blue-50 flex items-center justify-center gap-1.5"
          >
            <PencilIcon className="h-4 w-4" />
            <span>Edit Plan</span>
          </Button>
        ) : (
          <Button
            size="sm"
            className="absolute right-2 flex items-center justify-center md:px-3 px-2"
          >
            <PlusIcon className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">Add Diet Plan</span>
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData ? "Edit Diet Plan" : "Create Diet Plan"}</DialogTitle>
        </DialogHeader>

        {/* Provide initial data directly to form component */}
        <CreateDietPlanForm initialData={initialData} onSuccess={handleFormSuccess} />
      </DialogContent> 
    </Dialog>
  );
}