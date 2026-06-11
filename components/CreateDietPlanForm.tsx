"use client";

import { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import toast from "react-hot-toast";
import api from "@/utils/api";

type DayOfWeek = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
type MealType = "Breakfast" | "Morning_Snack" | "Lunch" | "Afternoon_Snack" | "Dinner" | "Pre_Workout" | "Post_Workout";

interface DietPlanForm {
  planId?: number;
  planName: string;
  description: string;
  startDate: string;
  endDate: string;
  meals: {
    dayOfWeek: DayOfWeek;
    mealType: MealType;
    targetCalories: number;
    targetProteinG: number;
    targetCarbsG: number;
    targetFatsG: number;
    suggestedFoods: string;
  }[];
}

interface CreateDietPlanFormProps {
  initialData?: DietPlanForm;
  onSuccess?: () => void;
}

export default function CreateDietPlanForm({ initialData, onSuccess }: CreateDietPlanFormProps) {
  const isEditMode = !!initialData?.planId;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<DietPlanForm>({
    defaultValues: {
      planName: "",
      description: "",
      startDate: "",
      endDate: "",
      meals: [
        {
          dayOfWeek: "Monday",
          mealType: "Breakfast",
          targetCalories: 0,
          targetProteinG: 0,
          targetCarbsG: 0,
          targetFatsG: 0,
          suggestedFoods: "",
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "meals",
  });

  // Hydrate form whenever initialData changes
  useEffect(() => {
    if (initialData) {
      reset(initialData);
    }
  }, [initialData, reset]);

  const onSubmit = async (data: DietPlanForm) => {
    try {
      let response;
      if (isEditMode && data.planId) {
        response = await api.post(`/home/update-diet-plan/${data.planId}`, data);
        toast.success(response?.data?.message || "Diet plan updated successfully");
      } else {
        response = await api.post("/home/create-diet-plan", data);
        toast.success(response?.data?.message || "Diet plan created successfully");
      }
      
      onSuccess?.(); // Trigger dynamic UI closing and dashboard reload
    } catch (error: any) {
      if (error.response) {
        const serverErrorMessage = error.response.data?.message;
        toast.error(serverErrorMessage || "Failed to save Diet Plan.");
        return;
      }
      toast.error("Something went wrong. Please try again.", { position: "top-center" });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-full">
      {/* Plan Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Plan Name</label>
          <Input
            {...register("planName", { required: true })}
            placeholder="Summer Shred"
            disabled={isSubmitting}
          />
        </div>

        <div>
          <label className="text-sm font-medium">Description</label>
          <Input
            {...register("description")}
            placeholder="High protein cutting diet"
          />
        </div>

        <div>
          <label className="text-sm font-medium">Start Date</label>
          <Input
            type="date"
            {...register("startDate", { required: true })}
            disabled={isSubmitting}
          />
        </div>

        <div>
          <label className="text-sm font-medium">End Date</label>
          <Input
            type="date"
            {...register("endDate", { required: true })}
            disabled={isSubmitting}
          />
        </div>
      </div>

      {/* Meals Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Scheduled Meals</h3>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              append({
                dayOfWeek: "Monday",
                mealType: "Lunch",
                targetCalories: 0,
                targetProteinG: 0,
                targetCarbsG: 0,
                targetFatsG: 0,
                suggestedFoods: "",
              })
            }
          >
            + Add Meal
          </Button>
        </div>

        {fields.map((field, index) => (
          <div key={field.id} className="rounded-lg border p-4 space-y-4 bg-gray-50/50">
            {/* Row 1: Dropdowns and Remove Controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select
                {...register(`meals.${index}.dayOfWeek`)}
                className="h-10 rounded-md border px-3 bg-background text-sm border-input"
                disabled={isSubmitting}
              >
                <option>Monday</option>
                <option>Tuesday</option>
                <option>Wednesday</option>
                <option>Thursday</option>
                <option>Friday</option>
                <option>Saturday</option>
                <option>Sunday</option>
              </select>

              <select
                {...register(`meals.${index}.mealType`)}
                className="h-10 rounded-md border px-3 bg-background text-sm border-input"
                disabled={isSubmitting}
              >
                <option>Breakfast</option>
                <option>Morning_Snack</option>
                <option>Lunch</option>
                <option>Afternoon_Snack</option>
                <option>Dinner</option>
                <option>Pre_Workout</option>
                <option>Post_Workout</option>
              </select>

              <Button
                type="button"
                variant="destructive"
                className="w-full md:w-auto"
                onClick={() => remove(index)}
                disabled={isSubmitting}
              >
                Remove
              </Button>
            </div>

            {/* Row 2: Calories & Macro Nutrients */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Calories (kcal)
                </label>
                <Input
                  type="number"
                  min="0"
                  {...register(`meals.${index}.targetCalories`, { 
                    valueAsNumber: true,
                    min: { value: 0, message: "Cannot be negative" }
                  })}
                  disabled={isSubmitting}
                  placeholder="Calories"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Protein (g)
                </label>
                <Input
                  type="number"
                  min="0"
                  {...register(`meals.${index}.targetProteinG`, { 
                    valueAsNumber: true,
                    min: { value: 0, message: "Cannot be negative" }
                  })}
                  placeholder="Protein"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Carbs (g)
                </label>
                <Input
                  type="number"
                  min="0"
                  {...register(`meals.${index}.targetCarbsG`, { 
                    valueAsNumber: true,
                    min: { value: 0, message: "Cannot be negative" }
                  })}
                  disabled={isSubmitting}
                  placeholder="Carbs"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  Fats (g)
                </label>
                <Input
                  type="number"
                  min="0"
                  {...register(`meals.${index}.targetFatsG`, { 
                    valueAsNumber: true,
                    min: { value: 0, message: "Cannot be negative" }
                  })}
                  placeholder="Fats"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {/* Row 3: Food Suggestions */}
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">
                Suggested Foods
              </label>
              <Textarea
                {...register(`meals.${index}.suggestedFoods`)}
                placeholder="Chicken breast, rice, broccoli..."
                disabled={isSubmitting}
              />
            </div>
          </div>
        ))}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : isEditMode ? "Update Diet Plan" : "Save Diet Plan"}
      </Button>
    </form>
  );
}