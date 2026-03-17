import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wind, Activity, Save, AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { apiClient } from '../api/client';
import { clsx } from 'clsx';
import { InteractiveContainer } from '../components/InteractiveContainer';
import { GeminiExplanation } from '../components/GeminiExplanation';

export function Vitals() {
    const [heartRate, setHeartRate] = useState('');
    const [breathRate, setBreathRate] = useState('');
    const [result, setResult] = useState<{ heart_rate: number; breath_rate: number } | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await apiClient.post('/vitals/predict', {
                heart_rate: parseInt(heartRate),
                resp_rate: parseInt(breathRate),
            });
            setResult(response.data);
        } catch (err) {
            console.error(err);
            setError('Failed to update vitals. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getHeartRateStatus = (hr: number) => {
        if (hr < 60) return { label: 'Bradycardia', color: 'text-amber-400 bg-amber-500/20 border-amber-500/30', icon: AlertTriangle };
        if (hr > 100) return { label: 'Tachycardia', color: 'text-rose-400 bg-rose-500/20 border-rose-500/30', icon: AlertCircle };
        return { label: 'Normal', color: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30', icon: CheckCircle };
    };

    const getBreathRateStatus = (rr: number) => {
        if (rr < 12) return { label: 'Bradypnea', color: 'text-amber-400 bg-amber-500/20 border-amber-500/30', icon: AlertTriangle };
        if (rr > 20) return { label: 'Tachypnea', color: 'text-rose-400 bg-rose-500/20 border-rose-500/30', icon: AlertCircle };
        return { label: 'Normal', color: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30', icon: CheckCircle };
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
        >
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl text-white shadow-lg shadow-purple-500/20">
                    <Wind className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white">Vitals Monitor</h1>
                    <p className="text-gray-400">Track Heart Rate and Respiratory Rate.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <InteractiveContainer className="p-6 h-fit" delay={0.1}>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <h3 className="font-semibold text-gray-200 text-lg">Update Readings</h3>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Heart Rate (bpm)</label>
                            <div className="relative">
                                <Activity className="absolute left-3 top-3.5 w-5 h-5 text-purple-400" />
                                <input
                                    type="number"
                                    value={heartRate}
                                    onChange={(e) => setHeartRate(e.target.value)}
                                    placeholder="e.g. 75"
                                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                    required min="30" max="250"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Respiratory Rate (/min)</label>
                            <div className="relative">
                                <Wind className="absolute left-3 top-3.5 w-5 h-5 text-purple-400" />
                                <input
                                    type="number"
                                    value={breathRate}
                                    onChange={(e) => setBreathRate(e.target.value)}
                                    placeholder="e.g. 16"
                                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                                    required min="5" max="60"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={clsx(
                                "w-full font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2",
                                loading ? "bg-gray-700 text-gray-400 cursor-not-allowed" : "bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white shadow-lg shadow-purple-500/20"
                            )}
                        >
                            {loading ? 'Saving...' : (<>Update Vitals <Save className="w-5 h-5" /></>)}
                        </button>

                        {error && (
                            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="bg-rose-500/20 text-rose-400 text-sm p-3 rounded-xl flex items-center gap-2 border border-rose-500/20">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
                            </motion.div>
                        )}
                    </form>
                </InteractiveContainer>

                <div className="space-y-6">
                    {result && (() => {
                        const hrStatus = getHeartRateStatus(result.heart_rate);
                        const rrStatus = getBreathRateStatus(result.breath_rate);
                        return (
                            <div className="space-y-4">
                                <InteractiveContainer className={clsx("p-5 flex items-center gap-4", hrStatus.color)} delay={0.2}>
                                    <div className="p-2 rounded-full bg-white/10"><hrStatus.icon className="w-6 h-6" /></div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70">Heart Rate</p>
                                        <p className="text-2xl font-black">{result.heart_rate} <span className="text-sm font-bold opacity-70">bpm</span></p>
                                        <p className="text-xs font-black uppercase tracking-[0.1em]">{hrStatus.label}</p>
                                    </div>
                                </InteractiveContainer>
                                <InteractiveContainer className={clsx("p-5 flex items-center gap-4", rrStatus.color)} delay={0.3}>
                                    <div className="p-2 rounded-full bg-white/10"><rrStatus.icon className="w-6 h-6" /></div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70">Respiratory Rate</p>
                                        <p className="text-2xl font-black">{result.breath_rate} <span className="text-sm font-bold opacity-70">/min</span></p>
                                        <p className="text-xs font-black uppercase tracking-[0.1em]">{rrStatus.label}</p>
                                    </div>
                                </InteractiveContainer>
                            </div>
                        );
                    })()}

                    {result && (
                        <GeminiExplanation
                            metricType="vitals"
                            data={{
                                heart_rate: result.heart_rate,
                                breath_rate: result.breath_rate,
                                level: "Heart Rate and Respiratory Rate Analysis"
                            }}
                        />
                    )}

                    <InteractiveContainer className="p-6 text-sm text-gray-400" delay={0.4}>
                        <h4 className="font-semibold text-gray-200 mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-purple-400" /> Normal Ranges</h4>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center pb-3 border-b border-white/5 last:border-0 last:pb-0">
                                <span className="font-semibold text-gray-300">Heart Rate</span>
                                <span className="font-black text-xs bg-white/5 px-3 py-1 rounded-full">60 - 100 bpm</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="font-semibold text-gray-300">Respiratory Rate</span>
                                <span className="font-black text-xs bg-white/5 px-3 py-1 rounded-full">12 - 20 /min</span>
                            </div>
                        </div>
                    </InteractiveContainer>
                </div>
            </div>
        </motion.div>
    );
}
