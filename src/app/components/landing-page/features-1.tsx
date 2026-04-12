import { Card, CardContent, CardHeader } from "@/app/components/ui/card";
import Image from "next/image";
import { ReactNode } from "react";

export default function Features() {
  return (
    <section
      className="bg-zinc-100 py-16 md:py-32 dark:bg-gray-900"
      id="features"
    >
      <div className="@container mx-auto max-w-5xl px-6">
        <div className="text-center">
          <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
            Features
          </h2>
          <p className="mt-4">
            Learning Robots is an educational robot powered by NVIDIA Jetson
            that brings real AI and robotics education into classrooms,
            workshops, and remote communities. It includes hands-on projects,
            structured lessons from beginner to expert, and an on-device AI
            mentor that guides students through every step.
          </p>
        </div>
        <div className="@min-4xl:max-w-full @min-4xl:grid-cols-3 mx-auto mt-8 grid max-w-sm gap-6 *:text-center md:mt-16">
          <Card className="group shadow-zinc-950/5">
            <CardHeader className="pb-3">
              <CardDecorator>
                <Image
                  className="w-100"
                  src="/landing_page/1.svg"
                  alt="Abstract Object"
                  height="100"
                  width="100"
                />
              </CardDecorator>

              <h3 className="mt-6 font-medium">Fully Offline</h3>
            </CardHeader>

            <CardContent>
              <p className="mt-3 text-sm">
                All lessons, AI models, and tools run directly on the robot. No
                internet connection, accounts, or cloud services required.
              </p>
            </CardContent>
          </Card>

          <Card className="group shadow-zinc-950/5">
            <CardHeader className="pb-3">
              <CardDecorator>
                <Image
                  className="w-100"
                  src="/landing_page/2.svg"
                  alt="Abstract Object"
                  height="100"
                  width="100"
                />
              </CardDecorator>

              <h3 className="mt-6 font-medium">Built‑in AI Coach</h3>
            </CardHeader>

            <CardContent>
              <p className="mt-3 text-sm">
                An onboard AI tutor explains concepts, answers questions, and
                helps debug projects in real time while students learn.
              </p>
            </CardContent>
          </Card>

          <Card className="group shadow-zinc-950/5">
            <CardHeader className="pb-3">
              <CardDecorator>
                <Image
                  className="w-100"
                  src="/landing_page/3.svg"
                  alt="Abstract Object"
                  height="100"
                  width="100"
                />
              </CardDecorator>

              <h3 className="mt-6 font-medium">Voice Interaction</h3>
            </CardHeader>

            <CardContent>
              <p className="text-sm">
                Speak naturally to the robot while learning. Ask questions and
                receive spoken explanations without interrupting your hands‑on
                work.
              </p>
            </CardContent>
          </Card>

          <Card className="group shadow-zinc-950/5">
            <CardHeader className="pb-3">
              <CardDecorator>
                <Image
                  className="w-100"
                  src="/landing_page/4.svg"
                  alt="Abstract Object"
                  height="100"
                  width="100"
                />
              </CardDecorator>

              <h3 className="mt-6 font-medium">Powered by NVIDIA Jetson</h3>
            </CardHeader>

            <CardContent>
              <p className="text-sm">
                The robot runs on an NVIDIA Jetson edge AI computer, enabling
                real computer vision, machine learning, and robotics
                applications.
              </p>
            </CardContent>
          </Card>

          <Card className="group shadow-zinc-950/5">
            <CardHeader className="pb-3">
              <CardDecorator>
                <Image
                  className="w-100"
                  src="/landing_page/5.svg"
                  alt="Abstract Object"
                  height="100"
                  width="100"
                />
              </CardDecorator>

              <h3 className="mt-6 font-medium">Hands‑On Robotics</h3>
            </CardHeader>

            <CardContent>
              <p className="text-sm">
                Learn by building and experimenting with real sensors, motors,
                and autonomous behaviors instead of simulations.
              </p>
            </CardContent>
          </Card>

          <Card className="group shadow-zinc-950/5">
            <CardHeader className="pb-3">
              <CardDecorator>
                <Image
                  className="w-100"
                  src="/landing_page/6.svg"
                  alt="Abstract Object"
                  height="100"
                  width="100"
                />
              </CardDecorator>

              <h3 className="mt-6 font-medium">Structured Learning Path</h3>
            </CardHeader>

            <CardContent>
              <p className="text-sm">
                A step‑by‑step curriculum guides learners from basic programming
                to advanced robotics and artificial intelligence.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

const CardDecorator = ({ children }: { children: ReactNode }) => (
  <div className="relative mx-auto size-60 duration-200 [--color-border:color-mix(in_oklab,var(--color-zinc-950)10%,transparent)] group-hover:[--color-border:color-mix(in_oklab,var(--color-zinc-950)20%,transparent)] dark:[--color-border:color-mix(in_oklab,var(--color-white)15%,transparent)] dark:group-hover:bg-white/5 dark:group-hover:[--color-border:color-mix(in_oklab,var(--color-white)20%,transparent)]">
    <div
      aria-hidden
      className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:24px_24px]"
    />
    <div
      aria-hidden
      className="bg-radial to-background absolute inset-0 from-transparent to-75%"
    />
    <div className="bg-background absolute inset-0 m-auto flex size-full items-center justify-center border-l border-t">
      {children}
    </div>
  </div>
);
