import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface CardProps {
    title: string;
    value: string | number | ReactNode;
    subtitle?: string;
    icon?: ReactNode;
    sentiment?: 'positive' | 'negative' | 'neutral' | 'warning';
    className?: string;
    delay?: number;
}

export function Card({ title, value, subtitle, icon, sentiment = 'neutral', className, delay = 0 }: CardProps) {
    const cardRef = useRef<HTMLDivElement>(null);

    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x);
    const mouseYSpring = useSpring(y);

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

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

    const sentimentColors = {
        positive: 'text-emerald-400',
        negative: 'text-rose-400',
        warning: 'text-amber-400',
        neutral: 'text-gray-100',
    };

    const borderGlows = {
        positive: 'after:from-emerald-500/40',
        negative: 'after:from-rose-500/40',
        warning: 'after:from-amber-500/40',
        neutral: 'after:from-purple-500/40',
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
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: delay, ease: "easeOut" }}
            className={twMerge(clsx(
                "group relative bg-[#1a1a24]/60 backdrop-blur-xl rounded-2xl p-6 border border-white/5",
                "hover:border-white/10 transition-colors duration-500",
                "shadow-xl shadow-black/50",
                "after:content-[''] after:absolute after:inset-0 after:rounded-2xl after:bg-gradient-to-br after:to-transparent after:opacity-0 hover:after:opacity-100 after:transition-opacity after:duration-500 after:pointer-events-none",
                borderGlows[sentiment],
                className
            ))}
        >
            {/* 3D Content Wrapper */}
            <div style={{ transform: "translateZ(30px)" }} className="relative z-10">
                <div className="flex items-start justify-between">
                    <div>
                        <motion.p
                            initial={{ opacity: 0.5 }}
                            whileHover={{ opacity: 1, x: 2 }}
                            className="text-[10px] font-black tracking-[0.2em] text-gray-500 uppercase mb-3"
                        >
                            {title}
                        </motion.p>
                        <div className={clsx("text-3xl font-black tracking-tighter leading-none mb-1", sentimentColors[sentiment])}>
                            {value}
                        </div>
                    </div>
                    {icon && (
                        <div className="p-3 bg-white/5 rounded-xl border border-white/5 group-hover:bg-white/10 group-hover:border-white/10 transition-all duration-300 shadow-lg">
                            <motion.div
                                whileHover={{ scale: 1.2, rotate: 12 }}
                                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                                className="text-gray-400 group-hover:text-white"
                            >
                                {icon}
                            </motion.div>
                        </div>
                    )}
                </div>

                {subtitle && (
                    <div className="mt-4 pt-4 border-t border-white/5">
                        <p className="text-xs text-gray-500 font-medium group-hover:text-gray-300 transition-colors">
                            {subtitle}
                        </p>
                    </div>
                )}
            </div>

            {/* Glowing Border Beam - Only visible on hover */}
            <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-[-50%] bg-[conic-gradient(from_0deg,transparent_0,transparent_25%,#fff_50%,transparent_75%,transparent_100%)] opacity-10 animate-[spin_4s_linear_infinite]" />
            </div>

            {/* Reflection Overlay */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
        </motion.div>
    );
}

