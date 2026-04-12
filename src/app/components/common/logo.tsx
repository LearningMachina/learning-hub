import { lusitana } from "@/styles/fonts";
import styles from "@/styles/home.module.css";
import clsx from "clsx";
import Image from "next/image";

export default function Logo() {
  return (
    <div
      className={`${lusitana.className} flex flex-row items-center leading-none text-foreground p-0 m-0`}
    >
      <Image
        src="/logo.svg"
        width={48}
        height={48}
        className="h-18 w-18"
        alt="L"
      />
      <span className={clsx("text-[34px]", styles.logo)}></span>
    </div>
  );
}
