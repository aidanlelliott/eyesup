"use client";
import Link from "next/link";
import { useHeaderCovered } from "@/features/globe/Globe";

export function Header({ animate = false, linkHome = false, fadeOut = false }: { animate?: boolean; linkHome?: boolean; fadeOut?: boolean }) {
  const waiting = useHeaderCovered() && animate;
  const logo = (
    <>
      eyes<span className="inline-block overflow-hidden align-bottom pb-[0.6em] mb-[-0.6em] mask-[linear-gradient(to_top,transparent,black_0.45em)]"><span className={`inline-block text-3 ${animate && !waiting ? "animate-rise motion-reduce:animate-none" : ""}`}>up</span></span>
    </>
  );

  return (
    <h1 className={`mt-[6dvh] portrait:mt-[12dvh] mb-10 pl-[0.3em] text-verdict font-display font-light flex justify-center select-none ${fadeOut ? "animate-fade-out motion-reduce:animate-none motion-reduce:invisible" : ""} ${animate ? "transition-opacity duration-1000 motion-reduce:transition-none" : ""} ${waiting ? "opacity-0" : ""}`}>
      {linkHome ? <Link href="/">{logo}</Link> : logo}
    </h1>
  );
}
