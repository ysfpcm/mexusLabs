import React, { useCallback, useEffect, useRef, forwardRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
  MotionProps,
} from "framer-motion";

interface TiltCardProps extends MotionProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const TiltCard = forwardRef<HTMLDivElement, TiltCardProps>(
  ({ children, className, style, initial, animate, transition }, ref) => {
    const innerRef = useRef<HTMLDivElement | null>(null);
    const combinedRef = useCallback((node: HTMLDivElement | null) => {
      innerRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    }, [ref]);

    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const scale = useMotionValue(1);
    const shouldReduceMotion = useReducedMotion();

    useEffect(() => {
      if (shouldReduceMotion) {
        x.set(0);
        y.set(0);
        scale.set(1);
      }
    }, [shouldReduceMotion, x, y, scale]);

    const xSpring = useSpring(x, { stiffness: 300, damping: 30 });
    const ySpring = useSpring(y, { stiffness: 300, damping: 30 });
    const scaleSpring = useSpring(scale, { stiffness: 300, damping: 30 });

    const transform = useMotionTemplate`perspective(1000px) rotateX(${xSpring}deg) rotateY(${ySpring}deg) scale(${scaleSpring})`;

    const ROTATION_RANGE = 25; // Increased from 15 to 25 for more tilt
    const HALF_ROTATION_RANGE = ROTATION_RANGE / 2;

    const handleMouseMove = (e: React.MouseEvent) => {
      if (shouldReduceMotion || !innerRef.current) return;

      const rect = innerRef.current.getBoundingClientRect();

      const width = rect.width;
      const height = rect.height;

      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const rY = ((mouseX / width) * ROTATION_RANGE) - HALF_ROTATION_RANGE;
      const rX = ((mouseY / height) * ROTATION_RANGE) - HALF_ROTATION_RANGE;

      x.set(-rX); // Invert x-axis rotation for natural tilt
      y.set(rY);
    };

    const handleMouseLeave = () => {
      x.set(0);
      y.set(0);
      scale.set(1);
    };

    return (
      <motion.div
        ref={combinedRef}
        onMouseEnter={() => {
          if (!shouldReduceMotion) scale.set(1.05);
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transformStyle: "preserve-3d",
          transform,
          transition: "transform 0.1s ease-out",
          backgroundColor: "#0f172a", // Lighter navy blue background
          borderRadius: "12px", // Rounded corners
          ...style,
        }}
        className={`${className} overflow-hidden`}
        initial={initial}
        animate={animate}
        transition={transition}
      >
        <div style={{ transform: "translateZ(50px)" }}>
          {children}
        </div>
      </motion.div>
    );
  }
);

TiltCard.displayName = "TiltCard";

export default TiltCard;
