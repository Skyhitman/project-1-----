import { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplets, Save, AlertCircle } from 'lucide-react';
import { apiClient } from '../api/client';
import { clsx } from 'clsx';
import { InteractiveContainer } from '../components/InteractiveContainer';
import { GeminiExplanation } from '../components/GeminiExplanation';

export function SpO2() {
    const [spo2Value, setSpo2Value] = useState('');
    const [result, setResult] = useState<{ value: number; level: string } | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await apiClient.post('/spo2/predict', { spo2: parseFloat(spo2Value) });
            setResult(response.data);
        } catch (err) {
            console.error(err);
            setError('Failed to update SpO₂. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getLevelColor = (level?: string) => {
        if (level === 'Severe Hypoxemia') return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
        if (level === 'Mild Hypoxemia') return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl text-white shadow-lg shadow-blue-500/20">
                    <Droplets className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white">SpO₂ Monitor</h1>
                    <p className="text-gray-400">Track Blood Oxygen Saturation levels.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <InteractiveContainer className="p-6 h-fit" delay={0.1}>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <h3 className="font-semibold text-gray-200 text-lg">New Reading</h3>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">SpO₂ (%)</label>
                            <input
                                type="number" step="0.1" value={spo2Value} onChange={(e) => setSpo2Value(e.target.value)}
                                placeholder="e.g. 98" min="50" max="100" required
                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>
                        <button type="submit" disabled={loading}
                            className={clsx("w-full font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2",
                                loading ? "bg-gray-700 text-gray-400 cursor-not-allowed" : "bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white shadow-lg shadow-blue-500/20"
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
                        <InteractiveContainer className={clsx("p-6 text-center", getLevelColor(result.level))} delay={0.2}>
                            <div className="text-5xl font-black mb-2">{result.value}%</div>
                            <div className="text-xs font-black uppercase tracking-[0.2em]">{result.level}</div>
                        </InteractiveContainer>
                    )}

                    {result && (
                        <GeminiExplanation
                            metricType="spo2"
                            data={{ spo2: result.value, pulse_rate: "N/A", level: result.level }}
                        />
                    )}
                    <InteractiveContainer className="p-6 text-sm text-gray-400" delay={0.3}>
                        <h4 className="font-semibold text-gray-200 mb-4">Clinical Ranges</h4>
                        <div className="space-y-3">
                            <ClinicalRow label="Normal" range="95 - 100%" color="text-emerald-400" />
                            <ClinicalRow label="Mild Hypoxemia" range="91 - 94%" color="text-amber-400" />
                            <ClinicalRow label="Severe Hypoxemia" range="< 90%" color="text-rose-400" />
                        </div>
                    </InteractiveContainer>
                </div>
            </div>
        </motion.div>
    );
}

function ClinicalRow({ label, range, color }: { label: string; range: string; color: string }) {
    return (
        <div className="flex justify-between items-center pb-3 border-b border-white/5 last:border-0 last:pb-0">
            <span className="font-semibold text-gray-300">{label}</span>
            <span className={clsx("font-black text-xs", color)}>{range}</span>
        </div>
    );
}

