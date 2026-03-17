import { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Upload, AlertCircle, FileText, Loader2, Wifi, Zap } from 'lucide-react';
import { apiClient } from '../api/client';
import { clsx } from 'clsx';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MovingECGSignal } from '../components/MovingECGSignal';
import { InteractiveContainer } from '../components/InteractiveContainer';
import { GeminiExplanation } from '../components/GeminiExplanation';

interface ECGResult {
    level: string;
    risk?: number;
    avg_heart_rate?: number;
    avg_resp_rate?: number;
    waveform?: number[];
}

interface LiveResult {
    model_0_score: number;
    model_1_score: number;
    model_2_score: number;
    ensemble_score: number;
    threshold: number;
    prediction: string;
    is_mi: boolean;
    ecg_signal: number[];
}

export function ECG() {
    const [datFile, setDatFile] = useState<File | null>(null);
    const [heaFile, setHeaFile] = useState<File | null>(null);
    const [result, setResult] = useState<ECGResult | null>(null);
    const [liveResult, setLiveResult] = useState<LiveResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [liveLoading, setLiveLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [espIp, setEspIp] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const [recordedSamples, setRecordedSamples] = useState(0);
    const [savedFilename, setSavedFilename] = useState<string | null>(null);

    // ---- File upload handler ----
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);
        setLiveResult(null);

        const formData = new FormData();
        if (datFile && heaFile) {
            formData.append('dat_file', datFile);
            formData.append('hea_file', heaFile);
        } else {
            setError('Please upload .dat + .hea files.');
            setLoading(false);
            return;
        }

        try {
            const response = await apiClient.post('/ecg/analyze', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setResult(response.data.ecg);
        } catch (err) {
            console.error(err);
            setError('Failed to analyze ECG. Please check file format.');
        } finally {
            setLoading(false);
        }
    };

    // ---- Live ESP32 handler ----
    const handleLiveAnalyze = async () => {
        if (!espIp.trim()) {
            setError('Please enter the ESP32 IP address.');
            return;
        }
        setLiveLoading(true);
        setError(null);
        setResult(null);
        setLiveResult(null);

        try {
            const response = await apiClient.get(`/ecg/predict/live?ip=${espIp.trim()}`);
            setLiveResult(response.data);
        } catch (err: any) {
            console.error(err);
            const detail = err?.response?.data?.detail || 'Failed to connect to ESP32.';
            setError(typeof detail === 'string' ? detail : JSON.stringify(detail));
        } finally {
            setLiveLoading(false);
        }
    };

    // ---- Recording Handlers ----
    const startRecording = async () => {
        try {
            await apiClient.post('/api/start-recording');
            setIsRecording(true);
            setRecordedSamples(0);
            setSavedFilename(null);
            
            // Periodically check sample count
            const interval = setInterval(async () => {
                if (!isRecording) {
                    clearInterval(interval);
                    return;
                }
                try {
                    const res = await apiClient.get('/state/current');
                    if (res.data.is_recording) {
                        // Note: We don't have a direct count in state/current 
                        // but we can infer if the list is growing if we added it 
                        // to the state. For now, let's just assume it's working 
                        // or add a simple counter if we want to be more precise.
                    }
                } catch (e) {
                    console.error("Failed to poll recording status", e);
                }
            }, 1000);
        } catch (err) {
            console.error(err);
            setError('Failed to start recording.');
        }
    };

    const stopRecording = async () => {
        try {
            const response = await apiClient.post('/api/stop-recording');
            setIsRecording(false);
            setSavedFilename(response.data.filename);
            setRecordedSamples(response.data.sample_count);
        } catch (err) {
            console.error(err);
            setError('Failed to stop recording.');
        }
    };

    const getRiskColor = (level?: string) => {
        if (level === 'HIGH') return 'text-rose-400 bg-rose-500/20 border-rose-500/30';
        if (level === 'MODERATE') return 'text-amber-400 bg-amber-500/20 border-amber-500/30';
        return 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30';
    };

    const chartData = result?.waveform?.slice(0, 500).map((val, i) => ({ time: i, value: val })) || [];
    const liveChartData = liveResult?.ecg_signal?.slice(0, 500).map((val, i) => ({ time: i, value: val })) || [];

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl text-white shadow-lg shadow-blue-500/20">
                    <Activity className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white">ECG Analysis</h1>
                    <p className="text-gray-400">Upload ECG recordings or connect ESP32 for live MI detection.</p>
                </div>
            </div>

            <div className="mb-8">
                <h3 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-500 animate-pulse" /> Live Monitoring Signal
                </h3>
                <MovingECGSignal />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* ===== LEFT: Upload + Live ESP32 ===== */}
                <div className="space-y-6">
                    {/* File Upload */}
                    <InteractiveContainer className="p-6 h-fit" delay={0.1}>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <h3 className="font-semibold text-gray-200 text-lg">Upload ECG Files</h3>
                            <div className="space-y-4">
                                <div className="p-4 rounded-xl border border-dashed border-white/10 hover:border-blue-500/30 transition-colors bg-white/5">
                                    <label className="flex flex-col items-center cursor-pointer">
                                        <Upload className="w-8 h-8 text-blue-400 mb-2" />
                                        <span className="text-sm text-gray-400 mb-1">PhysioNet .dat file</span>
                                        <input type="file" accept=".dat" onChange={(e) => setDatFile(e.target.files?.[0] || null)} className="hidden" />
                                        {datFile && <span className="text-xs text-blue-400 mt-1 font-bold">{datFile.name}</span>}
                                    </label>
                                </div>
                                <div className="p-4 rounded-xl border border-dashed border-white/10 hover:border-blue-500/30 transition-colors bg-white/5">
                                    <label className="flex flex-col items-center cursor-pointer">
                                        <FileText className="w-8 h-8 text-blue-400 mb-2" />
                                        <span className="text-sm text-gray-400 mb-1">Header .hea file</span>
                                        <input type="file" accept=".hea" onChange={(e) => setHeaFile(e.target.files?.[0] || null)} className="hidden" />
                                        {heaFile && <span className="text-xs text-blue-400 mt-1 font-bold">{heaFile.name}</span>}
                                    </label>
                                </div>
                            </div>
                            <button type="submit" disabled={loading}
                                className={clsx("w-full font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2",
                                    loading ? "bg-gray-700 text-gray-400 cursor-not-allowed" : "bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/20"
                                )}>
                                {loading ? (<><Loader2 className="w-5 h-5 animate-spin" /> Analyzing...</>) : (<>Analyze ECG <Activity className="w-5 h-5" /></>)}
                            </button>
                        </form>
                    </InteractiveContainer>

                    {/* Live ESP32 */}
                    <InteractiveContainer className="p-6 h-fit" delay={0.15}>
                        <h3 className="font-semibold text-gray-200 text-lg mb-4 flex items-center gap-2">
                            <Wifi className="w-5 h-5 text-emerald-400" /> Live ESP32 Analysis
                        </h3>
                        <div className="space-y-4">
                            <input
                                type="text"
                                placeholder="ESP32 IP (e.g. 192.168.1.100)"
                                value={espIp}
                                onChange={(e) => setEspIp(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 transition-colors"
                            />
                            <button
                                onClick={handleLiveAnalyze}
                                disabled={liveLoading}
                                className={clsx("w-full font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2",
                                    liveLoading ? "bg-gray-700 text-gray-400 cursor-not-allowed" : "bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/20"
                                )}>
                                {liveLoading ? (<><Loader2 className="w-5 h-5 animate-spin" /> Collecting 1250 samples...</>) : (<>Start Live Analysis <Zap className="w-5 h-5" /></>)}
                            </button>

                            <div className="pt-4 border-t border-white/10 space-y-3">
                                <div className="flex gap-3">
                                    {!isRecording ? (
                                        <button
                                            onClick={startRecording}
                                            className="flex-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 font-bold py-2 rounded-lg border border-rose-500/30 transition-all flex items-center justify-center gap-2 text-xs"
                                        >
                                            <div className="w-2 h-2 rounded-full bg-rose-500" /> Start Recording
                                        </button>
                                    ) : (
                                        <button
                                            onClick={stopRecording}
                                            className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-bold py-2 rounded-lg border border-emerald-500/30 transition-all flex items-center justify-center gap-2 text-xs"
                                        >
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Stop Recording
                                        </button>
                                    )}
                                </div>
                                {isRecording && (
                                    <div className="flex items-center justify-center gap-2 text-[10px] font-black text-rose-400 animate-pulse uppercase tracking-widest">
                                        Recording Live Session...
                                    </div>
                                )}
                                {savedFilename && (
                                    <div className="text-[10px] text-emerald-400 bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">
                                        <span className="font-black">SAVED:</span> {savedFilename} ({recordedSamples} samples)
                                    </div>
                                )}
                            </div>
                        </div>
                    </InteractiveContainer>
                </div>

                {/* ===== RIGHT: Results ===== */}
                <div className="space-y-6">
                    {error && (
                        <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="bg-rose-500/20 text-rose-400 text-sm p-3 rounded-xl flex items-center gap-2 border border-rose-500/20">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
                        </motion.div>
                    )}

                    {/* File upload result */}
                    {result && (
                        <>
                            <InteractiveContainer className={clsx("p-6", getRiskColor(result.level))} delay={0.2}>
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70">MI Risk Level</span>
                                    {result.risk != null && <span className="text-[10px] bg-white/10 px-3 py-1 rounded-full font-black">{(result.risk * 100).toFixed(1)}% RISK</span>}
                                </div>
                                <div className="text-4xl font-black mb-4">{result.level}</div>
                                {(result.avg_heart_rate || result.avg_resp_rate) && (
                                    <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-4 text-xs font-bold uppercase">
                                        <div><span className="opacity-70">Avg HR:</span> <span className="ml-1">{result.avg_heart_rate} bpm</span></div>
                                        <div><span className="opacity-70">Avg RR:</span> <span className="ml-1">{result.avg_resp_rate} /min</span></div>
                                    </div>
                                )}
                            </InteractiveContainer>
                            {chartData.length > 0 && (
                                <InteractiveContainer className="p-6" delay={0.3}>
                                    <h4 className="font-semibold text-gray-200 mb-4 flex items-center gap-2">
                                        <Activity className="w-4 h-4 text-blue-400" /> Waveform Analysis
                                    </h4>
                                    <ResponsiveContainer width="100%" height={200}>
                                        <LineChart data={chartData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                                            <XAxis dataKey="time" hide />
                                            <YAxis hide />
                                            <Tooltip contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid #ffffff10', borderRadius: '12px' }} />
                                            <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={false} animationDuration={2000} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </InteractiveContainer>
                            )}
                        </>
                    )}

                    {/* Live ESP32 result */}
                    {liveResult && (
                        <>
                            <InteractiveContainer className={clsx("p-6", liveResult.is_mi ? 'text-rose-400 bg-rose-500/20 border-rose-500/30' : 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30')} delay={0.2}>
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70">Ensemble Prediction</span>
                                    <span className="text-[10px] bg-white/10 px-3 py-1 rounded-full font-black">{(liveResult.ensemble_score * 100).toFixed(1)}%</span>
                                </div>
                                <div className="text-4xl font-black mb-4">{liveResult.prediction}</div>

                                <div className="pt-4 border-t border-white/10 space-y-3 text-xs font-bold">
                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="bg-white/5 rounded-lg p-3 text-center">
                                            <div className="text-[10px] opacity-60 mb-1">MODEL 0</div>
                                            <div>{(liveResult.model_0_score * 100).toFixed(1)}%</div>
                                        </div>
                                        <div className="bg-white/5 rounded-lg p-3 text-center">
                                            <div className="text-[10px] opacity-60 mb-1">MODEL 1</div>
                                            <div>{(liveResult.model_1_score * 100).toFixed(1)}%</div>
                                        </div>
                                        <div className="bg-white/5 rounded-lg p-3 text-center">
                                            <div className="text-[10px] opacity-60 mb-1">MODEL 2</div>
                                            <div>{(liveResult.model_2_score * 100).toFixed(1)}%</div>
                                        </div>
                                    </div>
                                    <div className="flex justify-between opacity-70 uppercase">
                                        <span>Threshold: {(liveResult.threshold * 100).toFixed(1)}%</span>
                                        <span>Ensemble: {(liveResult.ensemble_score * 100).toFixed(1)}%</span>
                                    </div>
                                </div>
                            </InteractiveContainer>

                            {liveChartData.length > 0 && (
                                <InteractiveContainer className="p-6" delay={0.3}>
                                    <h4 className="font-semibold text-gray-200 mb-4 flex items-center gap-2">
                                        <Activity className="w-4 h-4 text-emerald-400" /> Live ECG Signal
                                    </h4>
                                    <ResponsiveContainer width="100%" height={200}>
                                        <LineChart data={liveChartData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                                            <XAxis dataKey="time" hide />
                                            <YAxis hide />
                                            <Tooltip contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid #ffffff10', borderRadius: '12px' }} />
                                            <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} dot={false} animationDuration={2000} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </InteractiveContainer>
                            )}
                        </>
                    )}

                    {result && (
                        <GeminiExplanation
                            metricType="risk"
                            data={{ score: (result.risk || 0) * 10, level: result.level }}
                        />
                    )}
                </div>
            </div>
        </motion.div>
    );
}
