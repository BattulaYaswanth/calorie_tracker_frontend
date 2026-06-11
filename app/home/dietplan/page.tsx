'use client';

import api from '@/utils/api';
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import toast from 'react-hot-toast';
import { AddDietPlanButton } from '@/components/AddDietPlanButton';


export interface Meal {
  mealId: number;
  mealType: string;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFats: number;
  suggestedFoods: string;
}

export interface DietPlanData {
  planId: number;
  planName: string;
  description: string;
  dailyTotalCalories: number;
  weeklyMeals: Record<string, Meal[]>;
  startDate: string;
  endDate: string;
}

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function DietPlanDashboard() {
  const [dietPlans, setDietPlans] = useState<DietPlanData[]>([]);
  const [activePlanIndex, setActivePlanIndex] = useState<number>(0);
  const [activeDay, setActiveDay] = useState<string>('Monday');
  const [loading, setLoading] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  useEffect(() => {
    getDiet();
  }, []);
  console.log(dietPlans)
  const getDiet = async () => {
    setLoading(true);
    try {
      const resp = await api("/home/diet-plan");
      setDietPlans(resp.data);
    } catch (error) {
      console.error("Error loading diet plan", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePlan = async (planId: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this diet plan?");
    if (!confirmDelete) return;

    setIsDeleting(true);
    try {
      const response = await api.delete(`/home/delete-plan/${planId}`);
      toast.success(response?.data?.message || "Deleted successfully");
      const updatedPlans = dietPlans.filter(plan => plan.planId !== planId);
      setDietPlans(updatedPlans);
      setActivePlanIndex(0);
    } catch (error: any) {
      if (error.response) {
        toast.error(error.response.data?.message || "Failed to delete.");
        return;
      }
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  // --- HELPER TO PREPARE FORM INGEST DATA ---
  const getFlattenedEditData = (plan: DietPlanData) => {
    const flattenedMeals: any[] = [];
    if (plan.weeklyMeals) {
      Object.entries(plan.weeklyMeals).forEach(([day, mealsList]) => {
        mealsList.forEach((meal) => {
          flattenedMeals.push({
            dayOfWeek: day,
            mealType: meal.mealType,
            targetCalories: meal.targetCalories,
            targetProteinG: meal.targetProtein,
            targetCarbsG: meal.targetCarbs,
            targetFatsG: meal.targetFats,
            suggestedFoods: meal.suggestedFoods,
          });
        });
      });
    }
    return {
      planId: plan.planId,
      planName: plan.planName,
      description: plan.description,
      startDate: plan.startDate || "",
      endDate: plan.endDate || "",
      meals: flattenedMeals.length > 0 ? flattenedMeals : [
        { dayOfWeek: "Monday", mealType: "Breakfast", targetCalories: 0, targetProteinG: 0, targetCarbsG: 0, targetFatsG: 0, suggestedFoods: "" }
      ]
    };
  };

  if (loading) return <div className="p-8 text-center">Loading your plans...</div>;
  
  // Notice we render the top add button wrapper layout container frame even if empty arrays found!
  if (!dietPlans || dietPlans.length === 0) {
    return (
      <div className="max-w-5xl mx-auto p-6 relative">
        <AddDietPlanButton onSuccess={getDiet} mode="create" />
        <div className="p-8 text-center mt-12">No active diet plan found.</div>
      </div>
    );
  }

  const activePlan = dietPlans[activePlanIndex] || dietPlans[0];
  const todayMeals = activePlan.weeklyMeals?.[activeDay] ?? [];

  return (
    <div className="max-w-5xl mx-auto p-6 relative">
      
      {/* Absolute Header Create Trigger */}
      <AddDietPlanButton onSuccess={getDiet} mode="create" />

      {/* Plan Selector Tabs */}
      <div className="mb-6 mt-10 md:mt-0">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
          Select Diet Plan
        </label>
        <div className="flex gap-2 flex-wrap">
          {dietPlans.map((plan, index) => (
            <button
              key={plan.planId}
              onClick={() => {
                setActivePlanIndex(index);
                setActiveDay('Monday'); 
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                activePlanIndex === index
                  ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {plan.planName}
            </button>
          ))}
        </div>
      </div>
      
      {/* Header section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{activePlan.planName}</h1>
          <p className="text-gray-600 mt-1">{activePlan.description}</p>
          {activePlan.dailyTotalCalories > 0 && (
            <span className="inline-block mt-3 bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-md">
              Target: {activePlan.dailyTotalCalories} kcal/day
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto">
          
          {/* --- INTEGRATED EDIT BUTTON TRIGGER --- */}
          <AddDietPlanButton 
            initialData={getFlattenedEditData(activePlan)} 
            onSuccess={getDiet} 
            mode="edit" 
          />

          <Button
            type="button"
            variant="destructive"
            disabled={isDeleting}
            onClick={() => handleDeletePlan(activePlan.planId)}
            className="w-full sm:w-auto"
          >
            {isDeleting ? "Deleting..." : "Delete Plan"}
          </Button>
        </div>
      </div>

      {/* Days Navigation Tabs */}
      <div className="flex space-x-2 overflow-x-auto pb-3 mb-6 border-b border-gray-200">
        {DAYS_OF_WEEK.map((day) => (
          <button
            key={day}
            onClick={() => setActiveDay(day)}
            className={`px-4 py-2 rounded-full font-medium transition-colors whitespace-nowrap ${
              activeDay === day ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Meals Container Layout */}
      <div className="space-y-4">
        {todayMeals.length === 0 ? (
          <p className="text-gray-500 italic">No meals scheduled for {activeDay} in this plan.</p>
        ) : (
          todayMeals.map((meal: Meal) => (
            <div key={meal.mealId} className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex-1">
                <span className="inline-block px-2.5 py-0.5 text-xs font-semibold rounded-md bg-emerald-50 text-emerald-700 uppercase tracking-wide">
                  {meal.mealType.replace('_', ' ')}
                </span>
                <h3 className="text-lg font-semibold text-gray-800 mt-1">
                  {meal.suggestedFoods || "No food items entered"}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2 text-sm">
                <div className="bg-orange-50 text-orange-700 px-3 py-1.5 rounded-md text-center min-w-18.75">
                  <span className="block font-bold">{meal.targetCalories}</span>
                  <span className="text-xs text-orange-500">kcal</span>
                </div>
                <div className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-md text-center min-w-15">
                  <span className="block font-bold">{meal.targetProtein}g</span>
                  <span className="text-xs text-blue-500">Protein</span>
                </div>
                <div className="bg-purple-50 text-purple-700 px-3 py-1.5 rounded-md text-center min-w-15">
                  <span className="block font-bold">{meal.targetCarbs}g</span>
                  <span className="text-xs text-purple-500">Carbs</span>
                </div>
                <div className="bg-yellow-50 text-yellow-700 px-3 py-1.5 rounded-md text-center min-w-15">
                  <span className="block font-bold">{meal.targetFats}g</span>
                  <span className="text-xs text-yellow-500">Fats</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}