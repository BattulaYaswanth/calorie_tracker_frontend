"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from "@/utils/api"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { signupSchema } from "@/schemas/Schemas"
import { useOtpStore } from "@/store/store"

type SignupFormData = z.infer<typeof signupSchema>;

const SignUpPage = () => {
  const router = useRouter();
  const OtpData = useOtpStore((state)=>state.setOtpData)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting,isValid },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    mode:"onChange"
  });

  const onSubmit = async(data: SignupFormData) => {
    try {
      const response =await api.post("/api/auth/register",data);
      const {email,verificationToken} = response.data;
      OtpData(email,verificationToken)
      toast.success("Otp sent to your email")
      router.push("/auth/otp")
    } catch (error: any) {
    console.error("Signup error details:", error);

    // 1. Check if the server actually responded with an error payload
    if (error.response) {
      const status = error.response.status;
      // Look inside the response body for the message your Spring Boot app sent back
      // Spring Boot default error keys are usually 'message' or 'error'
      const serverMessage = error.response.data?.message || error.response.data?.error;
      if (status === 400 || status === 409) {
        toast.error(serverMessage || "Invalid data provided.", { position: "top-center" });
        return;
      }
    }
    // 2. Fallback for network issues (backend down) or other unhandled codes
    toast.error("Something went wrong. Please try again.", { position: "top-center" });
  }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Register your account</CardTitle>
          <CardDescription>Fill the details to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          {/* 1. Wrap onSubmit inside react-hook-form's handleSubmit */}
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
            
            <div>
              <Label htmlFor="email" className="mb-1.5">Email</Label>
              {/* 2. Register the input and remove value/onChange/required */}
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                disabled={isSubmitting}
                {...register('email')}
              />
              {/* 3. Display Zod validation errors */}
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="password" className="mb-1.5">Password</Label>
              {/* 2. Register the input and remove value/onChange/required */}
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                disabled={isSubmitting}
                {...register('password')}
              />
              {/* 3. Display Zod validation errors */}
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="confirmpassword" className="mb-1.5">Confirm Password</Label>
              {/* 2. Register the input and remove value/onChange/required */}
              <Input
                id="confirmpassword"
                type="password"
                placeholder="••••••••"
                disabled={isSubmitting}
                {...register('confirmPassword')}
              />
              {/* 3. Display Zod validation errors */}
              {errors.confirmPassword && (
                <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>
              )}
            </div>
            {/* 4. Disable button during submission */}
            <Button 
              type="submit" 
              disabled={isSubmitting || !isValid}
            >
              {isSubmitting ? 'Registering...' : 'Register'}
            </Button>
          </form>
            <div className="mt-4 text-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Already have an account?{" "}
                <Button 
                  variant="link" 
                  className="h-auto p-0 text-sm font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                  onClick={() => router.push("/auth/signin")}
                  disabled={isSubmitting}
                >
                  Sign In
                </Button>
              </span>
            </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default SignUpPage;