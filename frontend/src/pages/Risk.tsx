import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ShieldCheck, Activity, Search } from 'lucide-react';
import { apiClient } from '../api/client';
import { clsx } from 'clsx';
import { InteractiveContainer } from '../components/InteractiveContainer';
import { GeminiExplanation } from '../components/GeminiExplanation';

export function Risk() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchRisk = async () => {
            try {
                const response = await apiClient.get('/risk/final');
                setData(response.data);
            } catch (err: any) {
                console.error(err);
                setError(err.response?.data?.detail || 'Failed to calculate final risk. Ensure ECG data is uploaded.');
            } finally {
                setLoading(false);
            }
        };
        fetchRisk();
    }, []);

    const getRiskColor = (level?: string) => {
        if (level === 'HIGH') return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
        if (level === 'MODERATE') return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-2 border-rose-500 border-t-transparent shadow-lg shadow-rose-500/20"></div>
                <p className="text-gray-400 font-black uppercase tracking-[0.2em] text-xs">Processing Assessment...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-2xl mx-auto text-center mt-10">
                <InteractiveContainer className="p-8 border-rose-500/20">
                    <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-rose-500" />
                    <h2 className="text-xl font-bold text-rose-400 mb-2">Assessment Incomplete</h2>
                    <p className="text-rose-300/80 mb-6">{error}</p>
                    <button onClick={() => window.location.reload()} className="px-6 py-2 bg-rose-500 text-white rounded-full font-bold text-sm shadow-lg shadow-rose-500/20">Retry Analysis</button>
                </InteractiveContainer>
            </div>
        );
    }

    const final = data?.final;

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-gradient-to-br from-rose-500 to-red-600 rounded-xl text-white shadow-lg shadow-rose-500/20">
                    <ShieldCheck className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white">Final Risk Assessment</h1>
                    <p className="text-gray-400">Comprehensive analysis of all health metrics.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <InteractiveContainer className={clsx("p-8 flex flex-col items-center text-center", getRiskColor(final?.level))} delay={0.1}>
                    {final?.level === 'HIGH' ? (
                        <AlertTriangle className="w-16 h-16 mb-4 animate-pulse" />
                    ) : (
                        <ShieldCheck className="w-16 h-16 mb-4" />
                    )}
                    <h2 className="text-4xl font-black mb-2">{final?.level} RISK</h2>
                    <p className="text-lg font-bold opacity-80 uppercase tracking-widest">Score: {(final?.final_risk * 100).toFixed(1)}%</p>
                    {final?.level === 'HIGH' && (
                        <div className="mt-6 bg-white/10 p-4 rounded-xl text-[10px] font-black uppercase tracking-[0.1em] text-rose-400 border border-rose-500/20">
                            🚨 IMMEDIATE MEDICAL ATTENTION RECOMMENDED 🚨
                        </div>
                    )}
                </InteractiveContainer>

                <div className="space-y-4">
                    <h3 className="font-semibold text-gray-300 flex items-center gap-2">
                        <Search className="w-4 h-4 text-rose-400" /> Contributing Factors
                    </h3>
                    <div className="space-y-3">
                        <RiskFactor label="ECG Analysis" value={data?.ecg?.level} risk={data?.ecg?.level === 'HIGH'} delay={0.2} />
                        <RiskFactor label="Blood Pressure" value={data?.bp?.level} risk={data?.bp?.level?.includes?.('Stage')} delay={0.3} />
                        <RiskFactor label="SpO₂ Levels" value={data?.spo2?.level} risk={data?.spo2?.level !== 'Normal'} delay={0.4} />
                        <RiskFactor label="BMI" value={data?.bmi?.level} risk={data?.bmi?.level === 'Obese'} delay={0.5} />
                        <RiskFactor label="Diabetes Risk" value={data?.diabetes?.level} risk={data?.diabetes?.level === 'Diabetic'} delay={0.6} />
                    </div>
                </div>
            </div>

            {data && data.final && (
                <GeminiExplanation
                    metricType="risk"
                    data={{ score: (data.final.final_risk * 10).toFixed(1), level: data.final.level }}
                />
            )}
        </motion.div>
    );
}

function RiskFactor({ label, value, risk, delay }: { label: string; value: string | undefined; risk: boolean; delay: number }) {
    return (
        <InteractiveContainer
            delay={delay}
            className={clsx(
                "flex justify-between items-center p-4 transition-colors",
                risk ? "bg-rose-500/10 border-rose-500/20 text-rose-400" : "text-gray-400"
            )}
        >
            <div className="flex items-center gap-3">
                <Activity className={clsx("w-4 h-4", risk ? "text-rose-500" : "text-emerald-500")} />
                <span className="font-bold text-sm">{label}</span>
            </div>
            <span className={clsx("text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full", risk ? "text-rose-400 bg-rose-500/10" : "text-emerald-400 bg-emerald-500/10")}>
                {value || 'PENDING'}
            </span>
        </InteractiveContainer>
    );
}

