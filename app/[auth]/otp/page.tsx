"use client";

import { useState,useEffect } from "react";
import { useRouter } from "next/navigation"; // Added router for redirection after success
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useOtpStore } from "@/store/store";
import api from "@/utils/api";
import toast from "react-hot-toast";

type FormSubmitHandler = React.ComponentProps<"form">["onSubmit"];

export default function OtpPage() {
  const router = useRouter();
  const [otpValue, setOtpValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);
  const [isResending,setIsresending] = useState(false)
  // 2. Countdown Engine Loop
  useEffect(() => {
    if (timeLeft <= 0) return;

    const timerId = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timerId); // Cleanup interval loop on unmount
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
  };

  const { email, verificationToken, clearOtpData,setOtpData } = useOtpStore();
  const length = 6; 
  const handleOtpChange = (value: string) => {
    // 1. Guard check: Only update state if the input contains numbers (or is empty)
    if (value === "" || /^\d+$/.test(value)) {
      setOtpValue(value);
    }
  };

  const handleSubmit:FormSubmitHandler = async (e) => {
    e.preventDefault();
    if (otpValue.length < length) return;

    setIsSubmitting(true);
    try {
      // 2. CONVERT TO NUMBER HERE: Number(otpValue) converts "123456" into 123456
      const response = await api.post("/api/auth/verify-otp", {
        email,
        verificationToken,
        otp: Number(otpValue), 
      });

      toast.success(response.data?.message || "Identity verified successfully!");
      
      // 3. Clean up the Zustand storage session and push user forward
      clearOtpData();
      router.push("/auth/signin"); 
    } catch (error: any) {
      const backendErrorMessage = error.response?.data?.message || "Invalid OTP code.";
      toast.error(backendErrorMessage, { position: "top-center" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resendOtp = async() =>{
    setIsresending(true);
    try {
      // 2. CONVERT TO NUMBER HERE: Number(otpValue) converts "123456" into 123456
      const response = await api.post("/api/auth/resend-otp", {
        email,
        verificationToken 
      });
      setOtpData(response.data.email,response.data.verificationToken);
      toast.success(response.data?.message || "Identity verified successfully!");
    } catch (error: any) {
      const backendErrorMessage = error.response?.data?.message || "Invalid OTP code.";
      toast.error(backendErrorMessage, { position: "top-center" });
    } finally {
      setIsresending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md shadow-md text-center">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold tracking-tight">
            Verify your identity
          </CardTitle>
          <CardDescription className="text-sm">
            We sent a verification code to{" "}
            <span className="font-semibold text-foreground">{email || "your email"}</span>.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6 flex flex-col items-center">
            <InputOTP
              maxLength={length}
              value={otpValue}
              disabled={isSubmitting}
              onChange={handleOtpChange} // Uses our numeric-filtered handler
            >
              <InputOTPGroup className="gap-2">
                <InputOTPSlot index={0} className="h-14 w-14 text-xl font-semibold rounded-md border" />
                <InputOTPSlot index={1} className="h-14 w-14 text-xl font-semibold rounded-md border" />
                <InputOTPSlot index={2} className="h-14 w-14 text-xl font-semibold rounded-md border" />
                <InputOTPSlot index={3} className="h-14 w-14 text-xl font-semibold rounded-md border" />
                <InputOTPSlot index={4} className="h-14 w-14 text-xl font-semibold rounded-md border" />
                <InputOTPSlot index={5} className="h-14 w-14 text-xl font-semibold rounded-md border" />
              </InputOTPGroup>
            </InputOTP>

            <Button
              type="submit"
              className="w-full h-11 font-medium"
              disabled={isSubmitting || otpValue.length < length || isResending}
            >
              {isSubmitting ? "Verifying..." : "Verify Code"}
            </Button>
          </CardContent>
        </form>

        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Didn't receive the code?{" "}
            <Button
              variant="link"
              className="h-auto p-0 font-semibold text-primary hover:no-underline"
              onClick={resendOtp}
              disabled={isSubmitting || isResending || timeLeft > 0}
            >
              Resend
            </Button>
          </p>
          {timeLeft > 0 && (
            <p className="text-xs text-muted-foreground tracking-wide">
              You can request a new code in <span className="font-mono font-medium text-foreground">{formatTime(timeLeft)}</span>
            </p>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}