"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { signinSchema } from "@/schemas/Schemas"
import api from "@/utils/api"
import toast from "react-hot-toast"
import Cookies from 'js-cookie';
import { useRouter } from "next/navigation"
import { useHomeStore, useOtpStore } from "@/store/store"
import { useEffect } from "react"

type SigninFormData = z.infer<typeof signinSchema>;

const SignInPage = () => {
  const {setOtpData} = useOtpStore();
  const {setHomeData} = useHomeStore();
  const router = useRouter();
  useEffect(()=>{
    checkSession();
  },[])
  async function checkSession() {
  const refreshToken =
    Cookies.get("refreshToken");

  if (!refreshToken) return;

  try {
    const response = await api.post(
      `${process.env.NEXT_PUBLIC_API_URL}/api/auth/refresh`,
      null,
      {
        headers: {
          refreshToken:`Bearer ${refreshToken}`,
        },
      }
    );

    Cookies.set(
      "accessToken",
      response.data.accessToken
    );

    router.replace("/home");
  } catch {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
  }
}
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting,isValid },
  } = useForm<SigninFormData>({
    resolver: zodResolver(signinSchema),
    mode:"onChange"
  });

  const onSubmit = async(data: SigninFormData) => {
    try {
      const response =await api.post("/api/auth/login",data);
      const {
        email,
        accessToken,
        refreshToken,
        verificationToken,
        message,
      } = response.data;
      toast.success(message,{position:"top-center"})
      if(message === "PENDING_VERIFICATION"){
        setOtpData(email,verificationToken)
        router.push("/auth/otp");
        return
      }
      Cookies.set(
      "accessToken",
      accessToken,
      {expires:1/98,
        secure:
          process.env.NODE_ENV ===
          "production",
        sameSite: "lax",
      }
    );

    Cookies.set(
      "refreshToken",
      refreshToken,
      {
        expires:7,
        secure:
          process.env.NODE_ENV ===
          "production",
        sameSite: "lax",
      }
    );
      setHomeData(email,0);
      router.push("/home")
    } catch (error: any) {
    console.error("Authentication Error:", error);

    if (error.response) {
      const statusCode = error.response.status;
      // Extract the exact 'message' field from your ErrorResponseDto
      const serverErrorMessage = error.response.data?.message;

      // Handle 400 (InvalidCredentials)
      if (statusCode === 400) {
        toast.error(serverErrorMessage || "Invalid email or password.", { position: "top-center" });
        return;
      }
    }

    // Fallback for 500 errors or network failures
    toast.error("Something went wrong. Please try again.", { position: "top-center" });
  }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in to your account</CardTitle>
          <CardDescription>Enter your credentials to continue.</CardDescription>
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

            {/* 4. Disable button during submission */}
            <Button 
              type="submit" 
              disabled={isSubmitting || !isValid}
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
          <div className="mt-4 text-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Don't have an account?{" "}
              <Button 
                variant="link" 
                className="h-auto p-0 text-sm font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                onClick={() => router.push("/auth/signup")}
                disabled={isSubmitting}
              >
                Sign Up
              </Button>
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default SignInPage;