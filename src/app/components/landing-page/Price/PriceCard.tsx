import { Button } from "@/app/components/ui/button";
import { Separator } from "@/app/components/ui/separator";

type Props = { price: string; user: string; type: string };

export default function PriceCard({ price, user, type }: Props) {
  return (
    <div className="p-8 rounded-lg text-center">
      <p className="mt-12 mb-2 text-3xl font-semibold">{type}</p>
      <p className="">Great for private individuals</p>
      <Separator className="my-8 opacity-20" />
      <div className="text-2xl font-semibold">
        <span className="text-5xl">${price}</span>
      </div>
      <Separator className="my-8 opacity-20" />
      <div className="mt-6 space-y-3 opacity-50">
        <p>{user} User</p>
        <p>Unlimited Projects</p>
        <p>Downold Prototypes</p>
      </div>
      <div className="mt-6">
        <Button variant={"secondary"} size={"lg"}>
          Get Now
        </Button>
      </div>
    </div>
  );
}
