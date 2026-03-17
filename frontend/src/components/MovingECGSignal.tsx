import { motion } from 'framer-motion';

export function MovingECGSignal() {
    // SVG path for a standard ECG complex: P-QRS-T
    const ecgPath = "M0 50 L10 50 L15 45 L20 50 L25 50 L30 20 L35 80 L40 50 L50 50 L55 40 L65 50 L100 50";

    return (
        <div className="w-full h-32 bg-[#1a1a24]/50 rounded-xl border border-white/5 overflow-hidden relative">
            <div className="absolute inset-0 flex items-center">
                {/* Continuous moving signal */}
                <motion.div
                    className="flex whitespace-nowrap"
                    animate={{ x: ["0%", "-50%"] }}
                    transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                >
                    {[...Array(10)].map((_, i) => (
                        <svg key={i} width="200" height="100" viewBox="0 0 100 100" className="inline-block">
                            <path
                                d={ecgPath}
                                fill="none"
                                stroke="#10b981"
                                strokeWidth="2"
                                strokeLinecap="round"
                                style={{
                                    filter: 'drop-shadow(0 0 8px rgba(16, 185, 129, 0.6))'
                                }}
                            />
                        </svg>
                    ))}
                </motion.div>
            </div>

            {/* Grid lines overlay */}
            <div
                className="absolute inset-0 pointer-events-none opacity-10"
                style={{
                    backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
                    backgroundSize: '20px 20px'
                }}
            />

            {/* Scanning effect / Gradient mask */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#1a1a24] via-transparent to-[#1a1a24] opacity-80" />
        </div>
    );
}
