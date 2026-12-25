import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/** Eases wheel scrolling and keeps GSAP's scroll animations on the same clock. Touch scrolling stays native. */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      lerp: 0.12,
      // Stops below the menu by itself: it reads scroll-padding-top.
      anchors: true,
      allowNestedScroll: true,
      // An open dialog locks the page; the wheel must not move it.
      virtualScroll: () => !document.body.hasAttribute("data-scroll-locked"),
    });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, []);
}
