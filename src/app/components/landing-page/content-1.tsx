import Image from "next/image";

export default function ContentSection() {
  return (
    <section className="py-16 md:py-32" id="content-section">
      <div className="text-center mb-16">
        <h2 className="text-balance text-4xl font-semibold lg:text-5xl">
          Solution
        </h2>
      </div>
      <div className="mx-auto max-w-5xl space-y-8 px-6 md:space-y-16">
        <div className="grid gap-6 sm:grid-cols-2 md:gap-12 lg:gap-24">
          <div className="relative mb-6 sm:mb-0">
            <div className="bg-linear-to-b aspect-76/59 relative rounded-2xl from-zinc-300 to-transparent p-px dark:from-zinc-700">
              <Image
                src="/landing_page/tresor.png"
                className="hidden rounded-[15px] dark:block"
                alt="payments illustration dark"
                width={1207}
                height={929}
              />
              <Image
                //src="/payments-light.png"
                src="/landing_page/tresor.png"
                className="rounded-[15px] shadow dark:hidden"
                alt="payments illustration light"
                width={1207}
                height={929}
              />
            </div>
          </div>

          <div className="relative space-y-4">
            <div>
              <p className="text-muted-foreground">
                <span className="text-accent-foreground font-bold">
                  A Quest Creator can create a new quest with the help of ai
                  agents.
                </span>{" "}
              </p>
            </div>
            <div className="pt-1">
              <blockquote className="border-l-4 pl-4">
                <p>
                  The Quest Creator puts a name, description, number of
                  questions, start and end dates and the prize into a form, then
                  our system calls the gemini api to create a number of
                  questions with answers for the quest. The system stores
                  everything in a database. The Quest Creator can then publish
                  the quest to make it accessible to players. This part is a
                  normal nextjs app that does not require any game elements. But
                  the data is then used in a game.
                </p>
              </blockquote>
            </div>
            <div className="pt-6">
              <p className="text-muted-foreground">
                <span className="text-accent-foreground font-bold">
                  A Treasure Hunter can play published quests.
                </span>{" "}
              </p>
            </div>
            <div className="pt-1">
              <blockquote className="border-l-4 pl-4">
                <p>
                  The Treasure Hunter has a nextjs app that shows him a list of
                  available games (published) that he can start playing, a list
                  of games he is currently playing, old games he played,
                  together with stats (correctly answered questions, collected
                  QPs etc).
                </p>
              </blockquote>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
