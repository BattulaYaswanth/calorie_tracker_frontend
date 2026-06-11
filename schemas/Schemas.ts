import * as z from "zod"; 
 

export const signinSchema = z.object({
  email: z
    .email({ message: "Invalid email type" }),
    
  password: z
    .string({ error: "Password is required" })
    .min(6, { message: "Min Length is 6" })
});

export const signupSchema = z
  .object({
    email: z
      .email({ message: "Invalid email type" }),
      
    password: z
      .string({ error: "Password is required" })
      .min(6, { message: "Min Length is 6" }),
      
    confirmPassword: z
      .string({ error: "Confirm password is required" })
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"], // This points the error specifically to the confirmPassword field in your UI
  });

  export const otpSchema = z.object({
    email:z.email({error:"Email is Required"}),
    token:z.string({error:"Token is required"}),
    otp:z.int({error:"Otp must be 6 digits"})
  })
