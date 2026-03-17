import { useState } from 'react';
import { motion } from 'framer-motion';
import { Pipette, Save, AlertCircle } from 'lucide-react';
import { apiClient } from '../api/client';
import { clsx } from 'clsx';
import { InteractiveContainer } from '../components/InteractiveContainer';
import { GeminiExplanation } from '../components/GeminiExplanation';

export function Diabetes() {
    const [isDiabetic, setIsDiabetic] = useState<boolean>(false);
    const [fastingGlucose, setFastingGlucose] = useState('');
    const [hba1c, setHba1c] = useState('');
    const [result, setResult] = useState<{ value: string; level: string } | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await apiClient.post('/diabetes/predict', {
                diabetic: isDiabetic,
                fasting_glucose: fastingGlucose ? parseFloat(fastingGlucose) : null,
                hba1c: hba1c ? parseFloat(hba1c) : null,
            });
            setResult(response.data);
        } catch (err) {
            console.error(err);
            setError('Failed to update Diabetes status. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getRiskColor = (level?: string) => {
        if (level === 'High Risk' || level === 'Diabetic') return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
        if (level === 'Pre-diabetic') return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl text-white shadow-lg shadow-indigo-500/20">
                    <Pipette className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white">Diabetes Monitor</h1>
                    <p className="text-gray-400">Track Blood Glucose and HbA1c levels.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <InteractiveContainer className="p-6 h-fit" delay={0.1}>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <h3 className="font-semibold text-gray-200 text-lg">New Assessment</h3>

                        <div className="flex items-center gap-3">
                            <input type="checkbox" id="isDiabetic" checked={isDiabetic} onChange={(e) => setIsDiabetic(e.target.checked)}
                                className="w-5 h-5 text-indigo-500 rounded focus:ring-indigo-500 border-gray-600 bg-white/5" />
                            <label htmlFor="isDiabetic" className="text-sm font-medium text-gray-300">Known Diabetic?</label>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Fasting Glucose (mg/dL)</label>
                            <input type="number" value={fastingGlucose} onChange={(e) => setFastingGlucose(e.target.value)} placeholder="e.g. 95"
                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">HbA1c (%)</label>
                            <input type="number" step="0.1" value={hba1c} onChange={(e) => setHba1c(e.target.value)} placeholder="e.g. 5.7"
                                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all" />
                        </div>
                        <p className="text-xs text-gray-500">* Enter at least one value for assessment.</p>

                        <button type="submit" disabled={loading}
                            className={clsx("w-full font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2",
                                loading ? "bg-gray-700 text-gray-400 cursor-not-allowed" : "bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white shadow-lg shadow-indigo-500/20"
                            )}>
                            {loading ? 'Analyzing...' : (<>Assess Risk <Save className="w-5 h-5" /></>)}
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
                            <div className="text-3xl font-black mb-1">{result.value}</div>
                            <div className="text-xs font-black uppercase tracking-[0.2em]">{result.level}</div>
                        </InteractiveContainer>
                    )}

                    {result && (
                        <GeminiExplanation
                            metricType="diabetes"
                            data={{ glucose: result.value, category: result.level }}
                        />
                    )}
                    <InteractiveContainer className="p-6 text-sm text-gray-400" delay={0.3}>
                        <h4 className="font-semibold text-gray-200 mb-4">Diagnostic Criteria</h4>
                        <div className="space-y-3">
                            <DiagnosticRow label="Normal" range="< 100 mg/dL" color="text-emerald-400" />
                            <DiagnosticRow label="Pre-Diabetes" range="100 - 125 mg/dL" color="text-amber-400" />
                            <DiagnosticRow label="Diabetes" range="≥ 126 mg/dL" color="text-rose-400" />
                        </div>
                    </InteractiveContainer>
                </div>
            </div>
        </motion.div>
    );
}

function DiagnosticRow({ label, range, color }: { label: string; range: string; color: string }) {
    return (
        <div className="flex justify-between items-center pb-3 border-b border-white/5 last:border-0 last:pb-0">
            <span className="font-semibold text-gray-300">{label}</span>
            <span className={clsx("font-black text-xs bg-white/5 px-3 py-1 rounded-full", color)}>{range}</span>
        </div>
    );
}

