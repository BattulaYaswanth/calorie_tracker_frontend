"use client";

import { useHomeStore } from "@/store/store";
import api from "@/utils/api";
import {percentage} from "@/utils/percentage"
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import {
  Flame,
  Sparkles,
  Calendar,
} from "lucide-react";

import { LogMealDialog } from "@/components/MealLog";
import { useRouter } from "next/navigation";
import Image from "next/image";
import DashboardSkeleton from "@/components/DashboardSkeleton";
import { Button } from "@/components/ui/button";
import ChangeTargetCalorie from "@/components/ChangeTargetCalorie";

export interface Macronutrients {
  fat_g: number;
  fiber_g: number;
  sugar_g: number;
  protein_g: number;
  carbohydrates_g: number;
}

export interface FoodAnalysis {
  food_name: string;
  confidence: string;
  assumptions: string[];
  macronutrients: Macronutrients;
  estimated_calories: number;
  estimated_quantity: string;
}

export interface CalorieLog {
  logId: number;
  userId: number;
  name: string;
  description: string;
  imageUrl: string;
  userInputQuantity: string;
  llmFoodAnalysis: FoodAnalysis;
  estimatedCalories: number;
  loggedAt: string;
}

const HomePage = () => {
  const { setHomeData,total_calories } = useHomeStore();
  const router = useRouter();
  const [foodLogs, setFoodLogs] = useState<CalorieLog[]>([]);
  const [loading,setLoading] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    loadUser();
    loadCalorieResults();
  }, [total_calories]);

  async function loadUser() {
    setLoading(true)
    try {
      const response = await api.get("/home/user");
      setHomeData(response.data.email,response.data.totalCalories);
    } catch (error: any) {
      handleApiError(error);
    }finally{
      setLoading(false)
    }
  }

  async function loadCalorieResults() {
    setLoading(true)
    try {
      const response = await api.get("/home/calorie-results");
      setFoodLogs(response.data.calorieLogs || []);
    } catch (error: any) {
      handleApiError(error);
    }finally{
      setLoading(false)
    }
  }

  function handleApiError(error: any) {
    if (error.response) {
      const serverMessage =
        error.response.data?.message ||
        error.response.data?.error;

      toast.error(
        serverMessage || "Invalid data provided.",
        {
          position: "top-center",
        }
      );

      return;
    }

    toast.error(
      "Something went wrong. Please try again.",
      {
        position: "top-center",
      }
    );
  }

  const handleNewMealLogged = (newMeal: any) => {
  const normalizedMeal: CalorieLog = {
    logId: newMeal.logId ?? Date.now(),
    userId: newMeal.userId ?? 0,
    name: newMeal.name,
    description: newMeal.description,
    imageUrl: newMeal.imageUrl,
    userInputQuantity: newMeal.userInputQuantity,
    llmFoodAnalysis: newMeal.llmFoodAnalysis,
    estimatedCalories: newMeal.estimatedCalories,
    loggedAt: newMeal.loggedAt,
  };

    setFoodLogs((prev) => [normalizedMeal, ...prev]);
  };

  const today = new Date().toISOString().split("T")[0];

  const totalCalories = foodLogs
    .filter(
      (log) =>
        new Date(log.loggedAt).toISOString().split("T")[0] === today
    )
    .reduce(
      (acc, log) => acc + Number(log?.estimatedCalories ?? 0),
      0
    );

  const confidenceMap = {
    low: 50,
    medium: 75,
    high: 95,
  };

  const totalConfidence = foodLogs.reduce((acc, log) => {
    const confidence =
      confidenceMap[
        log?.llmFoodAnalysis?.confidence as keyof typeof confidenceMap
      ] ?? 0;

    return acc + confidence;
  }, 0);

  const confidenceRate =
    foodLogs.length > 0
      ? Math.round(totalConfidence / foodLogs.length)
      : 0;

  if(loading){
    return <DashboardSkeleton />
  }


  return (
    <div className="min-h-screen bg-slate-50/50 p-6 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              AI Nutrition Tracker
            </h1>

            <p className="text-muted-foreground text-sm">
              Snap, track, and analyze your meals instantly.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <LogMealDialog onMealLogged={handleNewMealLogged} />
            
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Total Calories Today
              </CardTitle>

              <Flame className="h-4 w-4 text-orange-500" />
            </CardHeader>
              <CardContent>
                <div className="flex items-start">
                  <div>
                    <div className="text-2xl font-bold">
                      {totalCalories} kcal
                    </div>

                    <p className="text-xs text-muted-foreground">
                      Target: {total_calories} kcal
                    </p>
                  </div>

                  <Button variant={"secondary"}
                    className="ml-auto cursor-pointer"
                    onClick={() => setIsDialogOpen(true)}
                  >
                    Increase Target Calorie
                  </Button>
                </div>
              </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Meals Logged
              </CardTitle>

              <Calendar className="h-4 w-4 text-blue-500" />
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold">
                {foodLogs.length}
              </div>

              <p className="text-xs text-muted-foreground">
                Consistently tracking
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                AI Accuracy Rate
              </CardTitle>

              <Sparkles className="h-4 w-4 text-purple-500" />
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold">{Number(confidenceRate)}%</div>

              <p className="text-xs text-muted-foreground">
                High-confidence sync metrics
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Meals */}
        <div>
          <h2 className="text-xl font-semibold tracking-tight mb-4">
            Recent Meals
          </h2>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {foodLogs.map((log) => {
                const analysis = log.llmFoodAnalysis;

                return (
                  <Card
                    key={log.logId}
                    className="overflow-hidden flex flex-col h-full"
                    onClick={() => {
                      router.push(`/home/${log.logId}`);
                    }}
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-muted">
                      <Image
                        src={log.imageUrl}
                        alt={analysis.food_name}
                        width={100}
                        height={100}
                        className="h-full w-full object-cover"
                        loading="eager"
                      />

                      <Badge
                        variant="secondary"
                        className="absolute top-3 right-3 bg-black/70 text-white border-none"
                      >
                        <Flame className="mr-1 h-3 w-3" />
                        {log.estimatedCalories} kcal
                      </Badge>
                    </div>

                    <CardHeader>
                      <CardTitle className="line-clamp-2 min-h-14">
                        {analysis.food_name}
                      </CardTitle>

                      <CardDescription>
                        Quantity: {log.userInputQuantity}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      {/* existing content */}
                    </CardContent>

                    <CardFooter className="border-t flex justify-between mt-auto">
                      <span className="text-xs">
                        Confidence:
                        <span className="ml-1 font-semibold capitalize">
                          {analysis.confidence}
                        </span>
                      </span>
                    </CardFooter>
                  </Card>
                );
              })}
          </div>
        </div>
      </div>
      <ChangeTargetCalorie 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen}
        previousCalorie={total_calories} 
      />
    </div>
  );
};

export default HomePage;