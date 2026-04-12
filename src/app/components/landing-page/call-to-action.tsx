import { Button } from "@/app/components/ui/button";
import Link from "next/link";

export default function CallToAction() {
  return (
    <section className="py-16 md:py-32" id="call-to-action">
      <div className="mx-auto max-w-5xl px-6">
        <div className="text-center">
          <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
            Start Creating Beautiful Quests with Artificial Intelligence and
            Gaming
          </h2>
          <p className="mt-4">
            Get started with our AI-powered quest generator tools and Let's have
            fun.
          </p>

          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Button size="lg">
              <Link href="/">
                <span>Start Building</span>
              </Link>
            </Button>

            <Button size="lg" variant="outline">
              <Link href="/">
                <span>Start Gaming</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
