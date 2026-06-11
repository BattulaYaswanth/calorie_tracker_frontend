import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import toast from "react-hot-toast"; // Assuming you want to alert the user
import api from "@/utils/api";
import { useRouter } from "next/navigation";
import { useHomeStore } from "@/store/store";

export default function ChangeTargetCalorie({
  open,
  onOpenChange,
  previousCalorie
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  previousCalorie: number;
}) {
  const [target, setTarget] = useState(previousCalorie ? String(previousCalorie) : "");
  const [loading,setLoading] = useState(false);
  const router = useRouter();
  const {setTotalCalories} = useHomeStore();
  useEffect(() => {
    if (open) {
      setTarget(String(previousCalorie));
    }
  }, [open, previousCalorie]);

  const handleSave = async () => {
    const calorieValue = Number(target);
    
    // 1. Validation check (Don't set loading to true BEFORE validation!)
    if (!target || calorieValue < 500) {
      toast.error("Target calories must be at least 500 kcal.");
      return; // Safely stops execution, button isn't locked
    }

    setLoading(true);
    try {
      // Pass target as an object if your backend expects a JSON body (e.g., { targetCalorie: 2000 })
      const response = await api.post("/home/update-targetcalorie", calorieValue );
      
      toast.success(response?.data?.message || "Successfully Updated");
      
      // 2. Tell the parent component to close the modal
      onOpenChange(false);

      setTotalCalories(calorieValue);
      
      // 3. Refresh server data
      router.refresh();
    } catch (error: any) {
      if (error.response) {
        const serverErrorMessage = error.response.data?.message;
        toast.error(serverErrorMessage || "Failed to update.");
        return;
      }
      toast.error("Something went wrong. Please try again.", { position: "top-center" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Set Calorie Target</DialogTitle>
        </DialogHeader>

        {/* 2. Added min="500" attribute to prevent sub-500 values in UI stepper buttons */}
        <Input
          type="number"
          min="500" 
          value={target} 
          onChange={(e) => setTarget(e.target.value)}
          disabled={loading}
          placeholder="Enter calories (min 500)"
        />

        <Button onClick={handleSave} disabled={loading}>
          Save
        </Button>
      </DialogContent>
    </Dialog>
  );
}