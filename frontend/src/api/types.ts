export interface Vitals {
    heart_rate?: number;
    breath_rate?: number;
}

export interface ECG {
    level?: string;
    avg_heart_rate?: number;
    avg_resp_rate?: number;
    // include chart data if available
}

export interface Metric {
    value?: number | string;
    level?: string;
}

export interface BMI {
    bmi?: number;
    level?: string;
}

export interface DashboardState {
    ecg?: ECG;
    bp?: Metric; // Blood Pressure Risk Level
    final?: Metric; // Final Risk Level
    vitals?: Vitals;
    spo2?: Metric;
    temperature?: Metric;
    diabetes?: Metric;
    bmi?: BMI;
    timestamp?: string;
}
