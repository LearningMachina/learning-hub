import Image from "next/image";

export default function About() {
  return (
    <div className="pt-16 pb-16" id="about">
      <div className="w-[80%] mx-auto grid grid-cols-1 xl:grid-cols-2 gap-10 items-center">
        {/*Image*/}
        <div
          data-aos="zoom-in"
          data-aos-anchor-placement="top-center"
          className="order-2 xl:order-1"
        >
          <Image
            src="/landing_page/about.jpg"
            alt="about"
            width={400}
            height={200}
            className="rounded-lg w-full"
          />
        </div>
        {/*Content/}
                <div className="order-1 xl:order-2">
                    <h1 className="mb-4 font-semibold text-lg capitalize">
                        What we do
                    </h1>
                    <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
                        Create your own AI Business easily.
                    </h1>
                    <p className="mb-8 text-base">
                        Our company develops end-to-end applications powered by
                        artificial intelligence, from design to production. We
                        offer tailor-made solutions such as chatbots,
                        recommendation systems, predictive analytics tools, and
                        computer vision applications. By integrating the latest
                        AI technologies, we help businesses automate their
                        processes, enhance customer experience, and optimize
                        performance. Our approach combines innovation,
                        efficiency, and ease of use to address real market
                        needs.
                    </p>
                    <Button
                        className="bg-rose-500 w-36 h-12 text-base uppercase"
                        size={'lg'}
                    >
                        About Us
                    </Button>
                </div>*/}
        <div className="relative space-y-4 order-1 xl:order-2">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold text-lg capitalize mb-6">
            How it works
          </h1>
          <h1 className="text-1xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4">
            Learning Robots combines computing, robotics, AI, and teaching into
            a single device.
          </h1>

          <div className="pt-10 text-lg sm:text-xl md:text-2xl lg:text-3xl">
            <p className="text-muted-foreground">
              <span className="text-accent-foreground font-bold">
                1. Turn it on
              </span>{" "}
            </p>
          </div>
          <div className="pt-1 text-md sm:text-lg md:text-xl lg:text-2xl">
            <blockquote className="border-l-4 pl-4">
              <p>The robot boots into a ready-to-learn environment.</p>
            </blockquote>
          </div>

          <div className="pt-6 text-lg sm:text-xl md:text-2xl lg:text-3xl">
            <p className="text-muted-foreground">
              <span className="text-accent-foreground font-bold">
                2. Ask questions naturally
              </span>{" "}
            </p>
          </div>
          <div className="pt-1 text-md sm:text-lg md:text-xl lg:text-2xl">
            <blockquote className="border-l-4 pl-4">
              <p>Students speak to the robot and get explanations instantly.</p>
            </blockquote>
          </div>

          <div className="pt-6 text-lg sm:text-xl md:text-2xl lg:text-3xl">
            <p className="text-muted-foreground">
              <span className="text-accent-foreground font-bold">
                3. Build and experiment
              </span>{" "}
            </p>
          </div>
          <div className="pt-1 text-md sm:text-lg md:text-xl lg:text-2xl">
            <blockquote className="border-l-4 pl-4">
              <p>
                Hands-on projects guide learners through robotics and AI
                concepts.
              </p>
            </blockquote>
          </div>

          <div className="pt-6 text-lg sm:text-xl md:text-2xl lg:text-3xl">
            <p className="text-muted-foreground">
              <span className="text-accent-foreground font-bold">
                4. Learn step by step
              </span>{" "}
            </p>
          </div>
          <div className="pt-1 text-md sm:text-lg md:text-xl lg:text-2xl">
            <blockquote className="border-l-4 pl-4">
              <p>From basic programming to advanced AI systems.</p>
            </blockquote>
          </div>
        </div>
      </div>
    </div>
  );
}
