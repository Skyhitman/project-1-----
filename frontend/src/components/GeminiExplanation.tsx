import { useState, useEffect } from 'react';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { apiClient } from '../api/client';
import { motion, AnimatePresence } from 'framer-motion';
import { InteractiveContainer } from './InteractiveContainer';

interface GeminiExplanationProps {
    metricType: 'bp' | 'vitals' | 'spo2' | 'temperature' | 'bmi' | 'diabetes' | 'risk';
    data: any;
}

export function GeminiExplanation({ metricType, data }: GeminiExplanationProps) {
    const [explanation, setExplanation] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isRateLimited, setIsRateLimited] = useState(false);

    const getCacheKey = () => `gemini_cache_${metricType}_${JSON.stringify(data)}`;

    const fetchExplanation = async (isRetry = false) => {
        if (!data) return;

        // 1. Check Cache first
        const cacheKey = getCacheKey();
        if (!isRetry) {
            const cached = sessionStorage.getItem(cacheKey);
            if (cached) {
                setExplanation(cached);
                setError(null);
                setIsRateLimited(false);
                return;
            }
        }

        setLoading(true);
        setError(null);
        setIsRateLimited(false);

        try {
            const response = await apiClient.post('/explanation/generate', {
                metric_type: metricType,
                data: data
            });

            const text = response.data.explanation;

            if (text.includes("rate limit reached") || text.includes("429")) {
                setIsRateLimited(true);
                setError("Rate limit reached. Please wait a moment.");
            } else {
                setExplanation(text);
                // Save to cache
                sessionStorage.setItem(cacheKey, text);
            }
        } catch (err: any) {
            console.error('Error fetching Gemini explanation:', err);
            const status = err.response?.status;
            if (status === 429) {
                setIsRateLimited(true);
                setError('Rate limit exceeded. Please wait 60 seconds.');
            } else {
                setError('Failed to load AI explanation.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setExplanation(null);
        fetchExplanation();
    }, [metricType, JSON.stringify(data)]);

    if (!data && !loading) return null;

    return (
        <InteractiveContainer className="mt-6 overflow-hidden border-indigo-500/20 bg-indigo-500/5" delay={0.4}>
            <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-indigo-400">
                        <Sparkles className="w-5 h-5" />
                        <h4 className="font-bold text-sm uppercase tracking-wider">AI Health Insights</h4>
                    </div>
                    {isRateLimited && (
                        <button
                            onClick={() => fetchExplanation(true)}
                            className="text-[10px] font-black uppercase tracking-tighter bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-300 px-3 py-1 rounded-full transition-colors"
                        >
                            Retry Now
                        </button>
                    )}
                </div>

                <AnimatePresence mode="wait">
                    {loading ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-3 text-gray-400 py-2"
                        >
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="text-sm">Gemini is analyzing your data...</span>
                        </motion.div>
                    ) : error ? (
                        <motion.div
                            key="error"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex items-center gap-2 text-rose-400 text-sm py-2"
                        >
                            <AlertCircle className="w-4 h-4" />
                            <span>{error}</span>
                        </motion.div>
                    ) : explanation ? (
                        <motion.div
                            key="content"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-gray-300 text-sm leading-relaxed"
                        >
                            {explanation}
                        </motion.div>
                    ) : null}
                </AnimatePresence>
            </div>
        </InteractiveContainer>
    );
}
