"use client"
import { DailyCaloriesChart } from "@/components/AreaChart";
import { AreaChartSkeleton } from "@/components/AreaChartSkeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api from "@/utils/api";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

interface CalorieData {
  date: string;
  calories: number;
} 

const page = () => {
    const [loading,setLoading] = useState(false)
    const [dailyCalorieData, setDailyCalorieData] = useState<CalorieData[]>([]);
    useEffect(() => {
        getCalories();
    },[])
    const getCalories =async () => {
        setLoading(true)
        try {
            const response = await api.get("/home/calorie-summary");
            setDailyCalorieData(response.data);
        }
        catch (error: any) {
        if (error.response) {
          const serverErrorMessage = error.response.data?.message;
          toast.error(serverErrorMessage || "Failed to fetch Analysis.");
          return;
        }
        toast.error("Something went wrong. Please try again.", { position: "top-center" });
        }
        finally{
            setLoading(false)
        }
    }

    if(loading){
      return <AreaChartSkeleton />
    }

    if (!dailyCalorieData || dailyCalorieData.length === 0) return <div className="p-8 text-center">No Previous Calories Analytics Was Found.</div>;

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Daily Calorie Intake</CardTitle>
        </CardHeader>

        <CardContent>
          <DailyCaloriesChart data={dailyCalorieData} />
        </CardContent>
      </Card>
    </div>
  );
}

export default page