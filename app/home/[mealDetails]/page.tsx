"use client";

import Image from "next/image";
import { use, useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Flame,
  Calendar,
  Scale,
  Beef,
  Wheat,
  Droplets,
  Apple,
  Sparkles,
} from "lucide-react";

import { CalorieLog } from "@/app/home/page";
import api from "@/utils/api";
import toast from "react-hot-toast";

// Extends CalorieLog flawlessly now that types align
interface MealData extends CalorieLog {}

export default function MealDetailsPage({ params }: { params: Promise<{ mealDetails: string }> }) {
  // Safe unwrapping for client component matching Next.js specifications
  const resolvedParams = use(params);
  const id = resolvedParams.mealDetails;

  const [loading, setLoading] = useState(false);
  const [mealData, setMealData] = useState<MealData | null>(null);

  useEffect(() => {
    const getMealDetails = async () => {
      setLoading(true);
      
      try {
        const response = await api.get(`/home/${Number(id)}`);
        setMealData(response.data);
      } catch (error: any) {
        if (error.response) {
          const serverErrorMessage = error.response.data?.message;
          toast.error(serverErrorMessage || "Failed to fetch meal details.");
          return;
        }
        toast.error("Something went wrong. Please try again.", { position: "top-center" });
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      getMealDetails();
    }
  }, [id]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading meal details...</div>;
  }

  if (!mealData) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Meal data not found.</div>;
  }

  // Destructure safe, typed values matching your exact schema
  const {
    imageUrl,
    estimatedCalories,
    name,
    description,
    userInputQuantity,
    loggedAt,
    llmFoodAnalysis,
  } = mealData;

  return (
    <div className="min-h-screen bg-muted/30 py-10 px-4">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Meal Details</h1>
          <p className="text-muted-foreground">
            AI-powered nutritional breakdown
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Image Card */}
          <Card>
            <CardContent className="p-0">
              <div className="relative aspect-video overflow-hidden rounded-xl">
                <Image
                  src={imageUrl || "/placeholder.jpg"}
                  alt={llmFoodAnalysis.food_name}
                  fill
                  className="object-cover"
                  loading="eager"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                <Badge className="absolute top-4 right-4">
                  <Flame className="mr-1 h-3 w-3" />
                  {estimatedCalories} kcal
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Meal Info */}
          <Card>
            <CardHeader>
              <CardTitle>{name}</CardTitle>
              <CardDescription>
                {description || "No description provided."}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">
                  <Scale className="mr-1 h-3 w-3" />
                  {userInputQuantity}
                </Badge>

                <Badge variant="secondary">
                  <Calendar className="mr-1 h-3 w-3" />
                  {new Date(loggedAt).toLocaleString()}
                </Badge>

                <Badge variant="secondary">
                  <Sparkles className="mr-1 h-3 w-3" />
                  {llmFoodAnalysis.confidence} confidence
                </Badge>
              </div>

              <div>
                <h3 className="font-semibold">Meal Name</h3>
                <p className="text-muted-foreground">
                  {llmFoodAnalysis.food_name}
                </p>
              </div>

              <div>
                <h3 className="font-semibold">Estimated Portion</h3>
                <p className="text-muted-foreground">
                  {llmFoodAnalysis.estimated_quantity}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Nutrition */}
        <Card>
          <CardHeader>
            <CardTitle>Nutritional Breakdown</CardTitle>
            <CardDescription>
              AI-estimated macronutrients
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Card>
                <CardContent className="p-4 text-center">
                  <Flame className="mx-auto mb-2 h-5 w-5" />
                  <p className="text-sm text-muted-foreground">Calories</p>
                  <p className="text-2xl font-bold">
                    {llmFoodAnalysis.estimated_calories}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <Beef className="mx-auto mb-2 h-5 w-5" />
                  <p className="text-sm text-muted-foreground">Protein</p>
                  <p className="text-2xl font-bold">
                    {llmFoodAnalysis.macronutrients.protein_g}g
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <Wheat className="mx-auto mb-2 h-5 w-5" />
                  <p className="text-sm text-muted-foreground">Carbs</p>
                  <p className="text-2xl font-bold">
                    {llmFoodAnalysis.macronutrients.carbohydrates_g}g
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <Droplets className="mx-auto mb-2 h-5 w-5" />
                  <p className="text-sm text-muted-foreground">Fat</p>
                  <p className="text-2xl font-bold">
                    {llmFoodAnalysis.macronutrients.fat_g}g
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <Apple className="mx-auto mb-2 h-5 w-5" />
                  <p className="text-sm text-muted-foreground">Fiber/Sugar</p>
                  <p className="text-2xl font-bold">
                    {llmFoodAnalysis.macronutrients.fiber_g}g / {llmFoodAnalysis.macronutrients.sugar_g}g
                  </p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Assumptions */}
        <Card>
          <CardHeader>
            <CardTitle>AI Assumptions</CardTitle>
            <CardDescription>
              Factors considered during analysis
            </CardDescription>
          </CardHeader>

          <CardContent>
            <ul className="space-y-3 list-disc pl-5">
              {llmFoodAnalysis.assumptions.map((item, index) => (
                <li key={index} className="text-muted-foreground">
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
