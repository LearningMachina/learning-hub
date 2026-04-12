"use client";

import { useState } from "react";
import { processPdfFile } from "./actions";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

export default function UploadPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsLoading(true);
    setMessage(null);

    if (e.target.files && e.target.files[0]) {
      try {
        const selectedFile = e.target.files[0];
        const formData = new FormData();
        formData.append("pdf", selectedFile);

        const result = await processPdfFile(formData);
        if (result.success) {
          setMessage({
            type: "success",
            text: result.message || "PDF processed successfully!",
          });
          e.target.value = ""; // Clear the file input after successful processing
        } else {
          setMessage({
            type: "error",
            text: result.error || "Failed to process PDF.",
          });
        }
      } catch (error) {
        setMessage({
          type: "error",
          text: "Failed to read the selected file.",
        });
      } finally {
        setIsLoading(false);
      }
    } else return;
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-between p-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          PDF Upload
        </h1>

        <Card className="w-full mb-6">
          <CardContent className="pt-6">
            <form className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="pdf-file">PDF File</Label>
                <Input
                  id="pdf-file"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  disabled={isLoading}
                  className="mt-2"
                />
              </div>

              {isLoading && (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-muted-foreground">Loading pdf...</span>
                </div>
              )}

              {message && (
                <Alert
                  variant={
                    message.type === "success" ? "default" : "destructive"
                  }
                >
                  <AlertTitle>
                    {message.type.charAt(0).toUpperCase() +
                      message.type.slice(1)}
                  </AlertTitle>
                  <AlertDescription>{message.text}</AlertDescription>
                </Alert>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
