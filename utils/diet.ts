// Matches the CreateMealRequestDTO in Spring Boot
export interface CreateMealRequest {
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  mealType: 'Breakfast' | 'Morning_Snack' | 'Lunch' | 'Afternoon_Snack' | 'Dinner' | 'Pre_Workout' | 'Post_Workout';
  targetCalories: number;
  targetProteinG?: number;
  targetCarbsG?: number;
  targetFatsG?: number;
  suggestedFoods?: string;
}

// Matches the CreateDietPlanRequestDTO in Spring Boot
export interface CreateDietPlanRequest {
  planName: string;
  description?: string;
  startDate: string; // YYYY-MM-DD format from HTML date picker
  endDate: string;   // YYYY-MM-DD format from HTML date picker
  meals: CreateMealRequest[];
}