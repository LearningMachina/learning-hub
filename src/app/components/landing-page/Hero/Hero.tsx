"use client";

import { Button } from "@/app/components/ui/button";
import { textToImageGemini } from "@/models/ImageRepository";
import { Loader } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

export default function Hero() {
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleImageGeneration = async () => {
    setLoading(true);
    const result = await textToImageGemini(prompt);
    setImage(result);
    if (result) setLoading(false);
    if (result) toast.success("Image generated successfuly");
  };

  const handleDownoldImage = () => {
    const link = document.createElement("a");
    link.target = "_blank";
    link.href = image;
    link.download = "generated-img.jpg";
    link.click();
  };

  return (
    <div className="w-[95%] min-h-screen relative mx-auto mt-[20vh]">
      {/*Content*/}
      <div className="relative z-10 text-white flex flex-col items-center justify-center">
        <h1
          data-aos="fade-up"
          className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-center bg-gradient-to-r from-orange-300 to-cyan-300 bg-clip-text text-transparent"
        >
          Create Beautiful Image with <br /> Artificial Intelligence{" "}
        </h1>
        <p
          data-aos="fade-up"
          data-aos-delay="100"
          className="mt-3 text-sm md:text-base font-semibold text-center text-gray-300"
        >
          Get started with our AI-powered image generator tools
        </p>

        {/*Prompt input box*/}
        <div className="h-11 md:h-16 w-[95%] sm:w-[90%] md:w-[80%] lg:w-[70%] xl:w-[60%] bg-white rounded-lg mt-12 px-2 md:px-6 flex items-center justify-between">
          <input
            type="text"
            placeholder="Generate Your Dream Image"
            className="h-full rounded-lg outline-none w-full text-black block flex-1 placeholder:text-xs sm:placeholder:text-base"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />

          <Button
            onClick={handleImageGeneration}
            variant={"default"}
            size={"lg"}
          >
            Generate
          </Button>
        </div>

        {/*Tags*/}
        <div className="flex items-center mt-6 space-x-4 flex-wrap space-y-3">
          <p>Popular Tag : </p>
          <Button variant={"secondary"}>Creative</Button>
          <Button variant={"secondary"}>Hyperreality</Button>
          <Button variant={"secondary"}>Steampunk</Button>
          <Button variant={"secondary"}>Animation</Button>
          <Button variant={"secondary"}>Business</Button>
          <br />
        </div>

        {/**Show Loading and Image */}
        {loading && (
          <div>
            <Loader className="animate-spin mt-6" />
          </div>
        )}
        {image && (
          <div className="mt-8 flex flex-col items-center">
            {" "}
            <Image
              src={image}
              width={1000}
              height={1000}
              className="max-w-full h-[500px] rounded-lg shadow-lg"
              loading="lazy"
              alt="AI Image"
            />
            <Button
              onClick={handleDownoldImage}
              className="mt-4 mb-4 bg-orange-500 hover:bg-orange-800"
            >
              Downold
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
