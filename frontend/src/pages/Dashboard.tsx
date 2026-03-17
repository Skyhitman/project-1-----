import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    Heart,
    Activity,
    Wind,
    Droplets,
    Thermometer,
    Scale,
    Pipette,
    AlertOctagon,
    CheckCircle,
    AlertTriangle
} from 'lucide-react';
import { apiClient } from '../api/client';
import type { DashboardState } from '../api/types';
import { Card } from '../components/Card';
import { clsx } from 'clsx';

export function Dashboard() {
    const [data, setData] = useState<DashboardState | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await apiClient.get<DashboardState>('/state/current');
                setData(response.data);
            } catch (err) {
                console.error('Failed to fetch dashboard data:', err);
                setError('Failed to load data. Please ensure the backend is running.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-2 border-rose-500 border-t-transparent"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center p-8 bg-rose-500/10 rounded-2xl border border-rose-500/20">
                <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-rose-500" />
                <p className="text-lg font-semibold text-rose-400">{error}</p>
            </div>
        );
    }

    const getRiskColor = (level?: string) => {
        if (level === 'HIGH') return 'text-rose-400';
        if (level === 'MODERATE') return 'text-amber-400';
        return 'text-emerald-400';
    };

    const getRiskBorderColor = (level?: string) => {
        if (level === 'HIGH') return 'border-l-rose-500';
        if (level === 'MODERATE') return 'border-l-amber-500';
        return 'border-l-emerald-500';
    };

    const finalRiskLevel = data?.final?.level || 'UNKNOWN';
    const isHighRisk = finalRiskLevel === 'HIGH';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
        >
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Patient Status</h1>
                    <p className="text-gray-400 mt-1">Real-time health monitoring dashboard</p>
                </div>
                <div className={clsx(
                    "px-5 py-2.5 rounded-full font-bold flex items-center gap-2 text-sm",
                    isHighRisk
                        ? "bg-rose-500/20 text-rose-400 border border-rose-500/30 shadow-lg shadow-rose-500/10"
                        : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-lg shadow-emerald-500/10"
                )}>
                    {isHighRisk ? <AlertOctagon className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                    {isHighRisk ? 'CRITICAL ALERT' : 'System Normal'}
                </div>
            </header>

            {isHighRisk && (
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-gradient-to-r from-rose-500/20 to-rose-900/20 border border-rose-500/30 p-6 rounded-2xl flex items-start gap-4"
                >
                    <div className="p-3 bg-rose-500/20 rounded-xl">
                        <AlertOctagon className="w-8 h-8 text-rose-500" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-rose-400">High Risk Detected</h3>
                        <p className="text-rose-300/80 mt-1">Immediate medical attention is advised based on current vitals and risk assessment.</p>
                    </div>
                </motion.div>
            )}

            {/* Risk Overview */}
            <section>
                <h2 className="text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-purple-400" /> Risk Assessment
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card
                        title="Final Risk Score"
                        value={data?.final?.level || '--'}
                        icon={<AlertTriangle className="w-6 h-6 text-purple-400" />}
                        className={clsx("border-l-4", getRiskBorderColor(data?.final?.level), getRiskColor(data?.final?.level))}
                        delay={0.1}
                    />
                    <Card
                        title="ECG / MI Risk"
                        value={data?.ecg?.level || '--'}
                        icon={<Activity className="w-6 h-6 text-blue-400" />}
                        className={clsx("border-l-4", getRiskBorderColor(data?.ecg?.level), getRiskColor(data?.ecg?.level))}
                        delay={0.2}
                    />
                    <Card
                        title="Blood Pressure Risk"
                        value={data?.bp?.level || '--'}
                        icon={<Heart className="w-6 h-6 text-rose-400" />}
                        className={clsx("border-l-4", getRiskBorderColor(data?.bp?.level), getRiskColor(data?.bp?.level))}
                        delay={0.3}
                    />
                </div>
            </section>

            {/* Vitals */}
            <section>
                <h2 className="text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2">
                    <Heart className="w-5 h-5 text-rose-400" /> Vital Signs
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card
                        title="Heart Rate"
                        value={`${data?.vitals?.heart_rate ?? '--'} bpm`}
                        icon={<Heart className="w-5 h-5 text-rose-400" />}
                        delay={0.4}
                    />
                    <Card
                        title="Resp. Rate"
                        value={`${data?.vitals?.breath_rate ?? '--'} /min`}
                        icon={<Wind className="w-5 h-5 text-cyan-400" />}
                        delay={0.5}
                    />
                    <Card
                        title="SpO₂"
                        value={`${data?.spo2?.value ?? '--'} %`}
                        icon={<Droplets className="w-5 h-5 text-blue-400" />}
                        delay={0.6}
                    />
                    <Card
                        title="Temperature"
                        value={`${data?.temperature?.value ?? '--'} °C`}
                        icon={<Thermometer className="w-5 h-5 text-orange-400" />}
                        delay={0.7}
                    />
                </div>
            </section>

            {/* Metabolic */}
            <section>
                <h2 className="text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2">
                    <Scale className="w-5 h-5 text-teal-400" /> Metabolic Health
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card
                        title="Blood Glucose"
                        value={data?.diabetes?.value || '--'}
                        icon={<Pipette className="w-5 h-5 text-indigo-400" />}
                        delay={0.8}
                    />
                    <Card
                        title="BMI"
                        value={
                            <div>
                                <span className="text-2xl font-bold">{data?.bmi?.bmi || '--'}</span>
                                {data?.bmi?.level && (
                                    <span className="ml-2 text-sm text-gray-400 font-normal">({data.bmi.level})</span>
                                )}
                            </div>
                        }
                        icon={<Scale className="w-5 h-5 text-teal-400" />}
                        delay={0.9}
                    />
                </div>
            </section>
        </motion.div>
    );
}
