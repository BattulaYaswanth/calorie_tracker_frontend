import api from '@/utils/api';
import { CreateDietPlanRequest } from '@/utils/diet';


export const createDietPlan = async (data: CreateDietPlanRequest) => {
  const response = await api({ url: "/home/create-diet-plan", method: "post", data });
  return response.data;
};