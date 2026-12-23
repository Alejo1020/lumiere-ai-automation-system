import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

/** True on wide screens (where the pinned hero has room) and when motion is allowed. */
export function useWideMotion() {
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px) and (min-height: 680px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 680px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide && !reduce;
}

/* Skill recipe "scroll-linked word reveal": the sentence lights up word by word at reading pace. */
function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}
export function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.35"] });
  const words = text.split(" ");
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className} aria-label={text}>
      <span aria-hidden>
        {words.map((w, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length - 0.08, i / words.length + 0.06]}>
            {w}
          </Word>
        ))}
      </span>
    </p>
  );
}

/* Skill recipe "parallax": the photo drifts slower than the page inside its frame. */
export function Parallax({ src, alt, className = "", imgClassName = "", amount = 10 }: { src: string; alt: string; className?: string; imgClassName?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${amount}%`, `${amount}%`]);
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.img src={src} alt={alt} loading="lazy" style={reduce ? undefined : { y, scale: 1 + amount / 45 }} className={`h-full w-full object-cover ${imgClassName}`} />
    </div>
  );
}

/* A line that draws itself as you read the steps (horizontal on desktop, vertical on phones). */
export function DrawnLine({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset: ["start 0.8", "end 0.55"] });
  const s = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0, 1]);
  return (
    <>
      <div aria-hidden className="absolute inset-x-0 top-0 hidden h-px bg-line md:block" />
      <motion.div aria-hidden style={{ scaleX: s }} className="absolute inset-x-0 top-0 hidden h-[2px] origin-left bg-pear md:block" />
      <div aria-hidden className="absolute bottom-0 left-0 top-0 w-px bg-line md:hidden" />
      <motion.div aria-hidden style={{ scaleY: s }} className="absolute bottom-0 left-0 top-0 w-[2px] origin-top bg-pear md:hidden" />
    </>
  );
}

/* Step marker that turns from outline to filled as the drawn line reaches it. */
export function StepDot({ target, at }: { target: React.RefObject<HTMLElement | null>; at: number }) {
  const { scrollYProgress } = useScroll({ target, offset: ["start 0.8", "end 0.55"] });
  const fill = useTransform(scrollYProgress, [Math.max(0, at - 0.05), at + 0.02], ["rgba(246,245,241,1)", "rgba(168,54,95,1)"]);
  return <motion.span aria-hidden style={{ backgroundColor: fill }} className="absolute -left-[37.5px] top-6 h-3 w-3 rounded-full border-2 border-pear bg-mist md:-top-[5px] md:left-0" />;
}

export type { ReactNode };
