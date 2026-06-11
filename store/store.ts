import { create } from 'zustand'

type OtpStore = {
  email:string,
  verificationToken:string,
  setOtpData: (email: string, verificationToken: string) => void;
  clearOtpData: () => void;
}
type HomeStore = {
  email:string,
  total_calories:number
  setHomeData: (email:string,totalCalories:number) => void,
  setTotalCalories: (total_calories:number) => void,
  clearHomeData: () => void;
}

export const useOtpStore = create<OtpStore>()((set) => ({
  email:"",
  verificationToken:"",
  // Action to set both values at once
  setOtpData: (email, verificationToken) => set({ email, verificationToken }),
  
  // Action to clear data after verification is done (good for security)
  clearOtpData: () => set({ email: "", verificationToken: "" }),
}))

export const useHomeStore = create<HomeStore>()((set) => ({
  email:"",
  total_calories:0,
  setHomeData: (email,total_calories)=> set({email,total_calories}),
  setTotalCalories: (total_calories) => set({total_calories}),
  clearHomeData: () => set({email:"",total_calories:0})
}))