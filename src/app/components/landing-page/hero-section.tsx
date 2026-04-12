import { Button } from "@/app/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { HeroHeader } from "@/app/components/landing-page/header";

export default function HeroSection() {
  return (
    <>
      <HeroHeader />

      <section className="" id="">
        <div className="py-16 md:py-32">
          <div className="relative mx-auto flex max-w-6xl flex-col px-6 lg:block">
            <div className="mx-auto max-w-lg text-center lg:ml-0 lg:w-1/2 lg:text-left">
              <h1 className="mt-8 max-w-2xl text-balance text-4xl font-medium md:text-4xl lg:mt-16 xl:text-4xl">
                <span className="bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-slate-900 dark:to-gray-700 bg-clip-text text-transparent">
                  Teach Robotics and AI Anywhere
                </span>
              </h1>
              <p className="mt-8 max-w-2xl text-pretty text-lg">
                A self-contained robot that teaches programming, robotics, and
                artificial intelligence — with its own built‑in AI tutor. No
                internet. No setup. Just turn it on and start learning.
              </p>

              <div className="mt-12 flex flex-col items-center justify-center gap-2 sm:flex-row lg:justify-start">
                <Button
                  size="lg"
                  className="px-5 text-base bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-slate-900 dark:to-gray-700"
                >
                  <Link href="/register">
                    <span className="text-nowrap">Start Learning</span>
                  </Link>
                </Button>
              </div>
            </div>
            <Image
              className="-z-10 order-first ml-auto h-56 w-full object-cover invert sm:h-96 lg:absolute lg:inset-0 lg:-right-20 lg:-top-96 lg:order-last lg:h-max lg:w-2/3 lg:object-contain dark:mix-blend-lighten dark:invert-0"
              src="/landing_page/abstract-bg.png"
              //src="https://ik.imagekit.io/lrigu76hy/tailark/abstract-bg.jpg?updatedAt=1745733473768"
              alt="Abstract Object"
              height="4000"
              width="3000"
            />
          </div>
        </div>
      </section>
    </>
  );
}
