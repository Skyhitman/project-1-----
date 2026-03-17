import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { twMerge } from 'tailwind-merge';

interface InteractiveContainerProps {
    children: ReactNode;
    className?: string;
    delay?: number;
}

export function InteractiveContainer({ children, className, delay = 0 }: InteractiveContainerProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseXSpring = useSpring(x);
    const mouseYSpring = useSpring(y);
    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["5deg", "-5deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-5deg", "5deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const xPct = mouseX / width - 0.5;
        const yPct = mouseY / height - 0.5;
        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
            }}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: delay }}
            className={twMerge(
                "group relative bg-[#1a1a24]/60 backdrop-blur-xl rounded-2xl border border-white/5",
                "hover:border-white/10 transition-colors duration-500",
                "shadow-2xl shadow-black/50",
                className
            )}
        >
            <div style={{ transform: "translateZ(20px)" }} className="relative z-10">
                {children}
            </div>

            {/* Glowing Border Beam */}
            <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-[-50%] bg-[conic-gradient(from_0deg,transparent_0,transparent_25%,rgba(244,63,94,0.2)_50%,transparent_75%,transparent_100%)] animate-[spin_4s_linear_infinite]" />
            </div>
        </motion.div>
    );
}
