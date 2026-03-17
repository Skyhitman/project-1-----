import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Save, AlertCircle } from 'lucide-react';
import { apiClient } from '../api/client';
import { clsx } from 'clsx';
import { InteractiveContainer } from '../components/InteractiveContainer';
import { GeminiExplanation } from '../components/GeminiExplanation';

export function BloodPressure() {
    const [systolic, setSystolic] = useState('');
    const [diastolic, setDiastolic] = useState('');
    const [result, setResult] = useState<{ level: string } | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await apiClient.post('/bp/predict', {
                systolic: parseInt(systolic),
                diastolic: parseInt(diastolic),
            });
            setResult(response.data);
        } catch (err) {
            console.error(err);
            setError('Failed to submit blood pressure. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getRiskColor = (level?: string) => {
        if (level?.includes('Stage 2') || level === 'Hypertensive Crisis')
            return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
        if (level?.includes('Stage 1'))
            return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
        if (level === 'Elevated')
            return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl text-white shadow-lg shadow-rose-500/20">
                    <Heart className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white">Blood Pressure</h1>
                    <p className="text-gray-400">Track systolic and diastolic readings.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <InteractiveContainer className="p-6 h-fit" delay={0.1}>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <h3 className="font-semibold text-gray-200 text-lg">New Reading</h3>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Systolic (mmHg)</label>
                            <input
                                type="number" value={systolic} onChange={(e) => setSystolic(e.target.value)}
                                placeholder="e.g. 120" required min="60" max="250"
                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Diastolic (mmHg)</label>
                            <input
                                type="number" value={diastolic} onChange={(e) => setDiastolic(e.target.value)}
                                placeholder="e.g. 80" required min="40" max="150"
                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>

                        <button type="submit" disabled={loading}
                            className={clsx("w-full font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2",
                                loading ? "bg-gray-700 text-gray-400 cursor-not-allowed" : "bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white shadow-lg shadow-rose-500/20"
                            )}>
                            {loading ? 'Submitting...' : (<>Submit Reading <Save className="w-5 h-5" /></>)}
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
                        <InteractiveContainer className={clsx("p-6 text-center", getRiskColor(result.level))} delay={0.2}>
                            <div className="text-4xl font-black mb-2">{systolic}/{diastolic}</div>
                            <div className="text-xs font-black uppercase tracking-[0.2em]">{result.level}</div>
                        </InteractiveContainer>
                    )}

                    {result && (
                        <GeminiExplanation
                            metricType="bp"
                            data={{ systolic, diastolic, level: result.level }}
                        />
                    )}

                    <InteractiveContainer className="p-6 text-sm text-gray-400" delay={0.3}>
                        <h4 className="font-semibold text-gray-200 mb-4">AHA Guidelines</h4>
                        <div className="space-y-3">
                            <GuidelineRow label="Normal" range="< 120/80" color="text-emerald-400" />
                            <GuidelineRow label="Elevated" range="120-129 / <80" color="text-amber-400" />
                            <GuidelineRow label="Hypertension Stage 1" range="130-139 / 80-89" color="text-orange-400" />
                            <GuidelineRow label="Hypertension Stage 2" range="≥ 140/90" color="text-rose-400" />
                        </div>
                    </InteractiveContainer>
                </div>
            </div>
        </motion.div>
    );
}

function GuidelineRow({ label, range, color }: { label: string; range: string; color: string }) {
    return (
        <div className="flex justify-between items-center pb-3 border-b border-white/5 last:border-0 last:pb-0">
            <span className="font-semibold text-gray-300">{label}</span>
            <span className={clsx("font-black text-xs bg-white/5 px-3 py-1 rounded-full", color)}>{range}</span>
        </div>
    );
}

