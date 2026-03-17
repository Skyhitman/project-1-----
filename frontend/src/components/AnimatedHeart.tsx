import { motion } from 'framer-motion';

const AnimatedHeart = () => {
    // Variety of heart variants for better coverage
    const hearts = [
        { id: 1, size: 400, xInit: -10, yInit: 20, duration: 25, delay: 0, opacity: 0.15, scale: 1 },
        { id: 2, size: 600, xInit: 110, yInit: -10, duration: 35, delay: 5, opacity: 0.1, scale: 1.2 },
        { id: 3, size: 300, xInit: 50, yInit: 110, duration: 20, delay: 2, opacity: 0.12, scale: 0.8 },
        { id: 4, size: 500, xInit: -20, yInit: 80, duration: 30, delay: 8, opacity: 0.08, scale: 1.1 },
        { id: 5, size: 450, xInit: 120, yInit: 70, duration: 28, delay: 12, opacity: 0.14, scale: 0.9 },
        { id: 6, size: 550, xInit: 30, yInit: -20, duration: 40, delay: 15, opacity: 0.07, scale: 1.3 },
    ];

    return (
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 bg-black">
            {hearts.map((heart) => (
                <motion.div
                    key={heart.id}
                    className="absolute"
                    initial={{
                        left: `${heart.xInit}%`,
                        top: `${heart.yInit}%`,
                        opacity: 0,
                        scale: heart.scale * 0.8,
                        rotate: 0,
                    }}
                    animate={{
                        left: [
                            `${heart.xInit}%`,
                            `${(heart.xInit + 40) % 110}%`,
                            `${(heart.xInit - 30 + 110) % 110}%`,
                            `${heart.xInit}%`
                        ],
                        top: [
                            `${heart.yInit}%`,
                            `${(heart.yInit + 50) % 110}%`,
                            `${(heart.yInit - 40 + 110) % 110}%`,
                            `${heart.yInit}%`
                        ],
                        opacity: [0, heart.opacity, heart.opacity * 1.5, heart.opacity * 0.8, 0],
                        scale: [
                            heart.scale * 0.8,
                            heart.scale * 1.1,
                            heart.scale * 0.9,
                            heart.scale * 1.2,
                            heart.scale * 0.8
                        ],
                        rotate: [0, 90, 180, 270, 360],
                    }}
                    transition={{
                        duration: heart.duration,
                        repeat: Infinity,
                        delay: heart.delay,
                        ease: "linear",
                    }}
                    style={{
                        width: heart.size,
                        height: heart.size,
                        // High precision mask to ensure NO edges are seen
                        maskImage: 'radial-gradient(circle at center, black 0%, black 30%, transparent 65%)',
                        WebkitMaskImage: 'radial-gradient(circle at center, black 0%, black 30%, transparent 65%)',
                    }}
                >
                    <div className="relative w-full h-full">
                        <img
                            src="/heart.png"
                            alt="Human Heart"
                            className="w-full h-full object-contain filter brightness-125 contrast-125"
                            style={{
                                // screen blend mode turns black to transparent
                                mixBlendMode: 'screen',
                                filter: 'drop-shadow(0 0 40px rgba(244, 63, 94, 0.4))'
                            }}
                        />
                        {/* Inner glow pulse overlay */}
                        <motion.div
                            animate={{
                                opacity: [0.2, 0.6, 0.2],
                                scale: [1, 1.05, 1],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="absolute inset-0 bg-rose-500/20 rounded-full blur-[100px]"
                        />
                    </div>
                </motion.div>
            ))}
        </div>
    );
};

export default AnimatedHeart;
