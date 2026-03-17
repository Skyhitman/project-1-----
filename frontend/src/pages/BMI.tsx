import { useState } from 'react';
import { motion } from 'framer-motion';
import { Scale, Calculator, AlertCircle } from 'lucide-react';
import { apiClient } from '../api/client';
import { clsx } from 'clsx';
import { InteractiveContainer } from '../components/InteractiveContainer';
import { GeminiExplanation } from '../components/GeminiExplanation';

interface BMIResult {
    bmi: number;
    category: string;
    bmi_risk: number;
}

export function BMI() {
    const [height, setHeight] = useState('');
    const [weight, setWeight] = useState('');
    const [result, setResult] = useState<BMIResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await apiClient.post('/bmi/calculate', {
                height_cm: parseFloat(height),
                weight_kg: parseFloat(weight),
            });
            setResult(response.data);
        } catch (err) {
            console.error(err);
            setError('Failed to calculate BMI. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getCategoryColor = (category?: string) => {
        if (category === 'Obese') return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
        if (category === 'Overweight') return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
        if (category === 'Underweight') return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl text-white shadow-lg shadow-teal-500/20">
                    <Scale className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white">BMI Calculator</h1>
                    <p className="text-gray-400">Calculate your Body Mass Index and health risk.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <InteractiveContainer className="p-6 h-fit" delay={0.1}>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <h3 className="font-semibold text-gray-200 text-lg">Enter Measurements</h3>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Height (cm)</label>
                            <input
                                type="number" value={height} onChange={(e) => setHeight(e.target.value)}
                                placeholder="e.g. 175" required min="50" max="300"
                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Weight (kg)</label>
                            <input
                                type="number" value={weight} onChange={(e) => setWeight(e.target.value)}
                                placeholder="e.g. 70" required min="10" max="500"
                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>

                        <button type="submit" disabled={loading}
                            className={clsx("w-full font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2",
                                loading ? "bg-gray-700 text-gray-400 cursor-not-allowed" : "bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white shadow-lg shadow-teal-500/20"
                            )}>
                            {loading ? 'Calculating...' : (<>Calculate <Calculator className="w-5 h-5" /></>)}
                        </button>

                        {error && (
                            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="bg-rose-500/20 text-rose-400 text-sm p-3 rounded-xl flex items-center gap-2 border border-rose-500/20">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
                            </motion.div>
                        )}
                    </form>
                </InteractiveContainer>

                <div className="space-y-6">
                    {result && (
                        <InteractiveContainer className={clsx("p-6 text-center", getCategoryColor(result.category))} delay={0.2}>
                            <div className="text-5xl font-black mb-2">{result.bmi.toFixed(1)}</div>
                            <div className="text-xs font-black uppercase tracking-[0.2em] mb-3">{result.category}</div>
                            <div className="text-xs font-bold opacity-70">Risk Contribution: {(result.bmi_risk * 100).toFixed(1)}%</div>
                        </InteractiveContainer>
                    )}

                    {result && (
                        <GeminiExplanation
                            metricType="bmi"
                            data={{
                                bmi: result.bmi.toFixed(1),
                                height: height,
                                weight: weight,
                                category: result.category
                            }}
                        />
                    )}

                    <InteractiveContainer className="p-6 text-sm text-gray-400" delay={0.3}>
                        <h4 className="font-semibold text-gray-200 mb-4">WHO Classification</h4>
                        <div className="space-y-3">
                            <ClassificationRow label="Underweight" range="< 18.5" color="text-blue-400" />
                            <ClassificationRow label="Normal" range="18.5 - 24.9" color="text-emerald-400" />
                            <ClassificationRow label="Overweight" range="25 - 29.9" color="text-amber-400" />
                            <ClassificationRow label="Obese" range="≥ 30" color="text-rose-400" />
                        </div>
                    </InteractiveContainer>
                </div>
            </div>
        </motion.div>
    );
}

function ClassificationRow({ label, range, color }: { label: string; range: string; color: string }) {
    return (
        <div className="flex justify-between items-center pb-3 border-b border-white/5 last:border-0 last:pb-0">
            <span className="font-semibold text-gray-300">{label}</span>
            <span className={clsx("font-black text-xs bg-white/5 px-3 py-1 rounded-full", color)}>{range}</span>
        </div>
    );
}

