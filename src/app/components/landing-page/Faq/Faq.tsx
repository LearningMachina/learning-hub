import Image from "next/image";
import FaqCard from "./FaqCard";

export default function Faq() {
  return (
    <div className="py-16 bg-zinc-100 dark:bg-gray-900" id="faq">
      <div className="w-[80%] mx-auto mt-16 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        {/*Image*/}
        <div data-aos="zoom-out" data-aos-anchor-placement="top-center">
          <Image
            src="/landing_page/faq.png"
            alt="faq"
            width={500}
            height={500}
          />
        </div>

        {/*Faq card*/}
        <div className="">
          <FaqCard />
        </div>
      </div>
    </div>
  );
}
