"use client"
import React, { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Plus,
  Image as ImageIcon,
  Camera,
  X,
} from "lucide-react";
import api from "@/utils/api";
import toast from "react-hot-toast";
import { PageLoader } from "./Loader";
import { useRouter } from "next/navigation";

export function LogMealDialog({ onMealLogged }: any) {
  const [isOpen, setIsOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [name,setName] = useState("");
  const [inputQuantity,setInputQuantity] = useState("");
  const [userDescription, setUserDescription] = useState("");
  const[loading,setLoading] = useState(false)
  const router = useRouter();

  const [isCameraActive, setIsCameraActive] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startWebcam = async () => {
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error(error);
      alert("Unable to access webcam");
      setIsCameraActive(false);
    }
  };

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;

        const file = new File(
          [blob],
          `meal-${Date.now()}.jpg`,
          {
            type: "image/jpeg",
          }
        );

        setSelectedFile(file);
        setImageUrl(URL.createObjectURL(file));

        stopWebcam();
      },
      "image/jpeg",
      0.95
    );
  };

  const handleClose = (open: boolean) => {
    setIsOpen(open);

    if (!open) {
      stopWebcam();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      alert("Please select an image");
      return;
    }

    const formData = new FormData();

    formData.append("file", selectedFile);
    formData.append("quantity", inputQuantity);
    formData.append("name", name);
    formData.append("description", userDescription);
    setLoading(true)
    try {
      const response = await api.post(
        "/home/add-meal",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      onMealLogged?.(response.data);
      toast.success(response.data.message ?? "Meal added successfully");
      setSelectedFile(null);
      setImageUrl("");
      setUserDescription("");
      setInputQuantity("")
      setName("")
      setIsOpen(false);
    } catch (error: any) {
      console.log("error",error)
        if (error.response) {
          const statusCode = error.response.status;
          // Extract the exact 'message' field from your ErrorResponseDto
          const serverErrorMessage = error.response.data?.message;
          console.log(serverErrorMessage)
          if (statusCode === 400) {
            toast.error(serverErrorMessage || "Bad Request", { position: "top-center" });
            return;
          }
        }

        // Fallback for 500 errors or network failures
        toast.error("Something went wrong. Please try again.", { position: "top-center" });
      }finally{
        setLoading(false);
      }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogTrigger asChild>
        <Button className="w-full sm:w-auto gap-2">
          <Plus className="h-4 w-4" />
          Log New Meal
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-106.25">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Log New Meal
          </DialogTitle>

          <DialogDescription>
            Upload or capture a meal image.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Food Photo</Label>

            <div className="relative w-full h-56 border rounded-lg overflow-hidden">
              {isCameraActive ? (
                <div className="relative w-full h-full">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />

                  <Button
                    type="button"
                    onClick={capturePhoto}
                    className="absolute bottom-3 left-1/2 -translate-x-1/2"
                  >
                    <Camera className="mr-2 h-4 w-4" />
                    Capture
                  </Button>
                </div>
              ) : imageUrl ? (
                <div className="relative w-full h-full">
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />

                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => {
                      setSelectedFile(null);
                      setImageUrl("");
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-3">
                  <ImageIcon className="h-8 w-8 text-muted-foreground" />

                  <input
                    type="file"
                    accept="image/*"
                    id="meal-image"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];

                      if (!file) return;

                      setSelectedFile(file);
                      setImageUrl(URL.createObjectURL(file));
                    }}
                    disabled={loading}
                  />

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      document.getElementById("meal-image")?.click()
                    }
                  >
                    Upload Image
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={startWebcam}
                  >
                    <Camera className="mr-2 h-4 w-4" />
                    Use Webcam
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="meal-description">
              Name?
            </Label>

            <Textarea
              id="meal-description"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              placeholder="Chicken salad, rice, vegetables..."
              disabled={loading}
              required
            />
          </div>

          <div>
            <Label htmlFor="meal-description">
              Quantity?
            </Label>

            <Textarea
              id="meal-description"
              value={inputQuantity}
              onChange={(e) =>
                setInputQuantity(e.target.value)
              }
              placeholder="250 grams..."
              disabled={loading}
              required
            />
          </div>

          <div>
            <Label htmlFor="meal-description">
              What did you eat?
            </Label>

            <Textarea
              id="meal-description"
              value={userDescription}
              onChange={(e) =>
                setUserDescription(e.target.value)
              }
              placeholder="Chicken salad, rice, vegetables..."
              disabled={loading}
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={!selectedFile || loading || !name || !inputQuantity || !userDescription}
              className="w-full"
            >
              {loading ? (
                <>
                  <PageLoader />
                  Analyzing Meal...
                </>
              ) : (
                "Analyze & Save Meal"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}