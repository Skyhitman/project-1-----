import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { ECG } from './pages/ECG';
import { BMI } from './pages/BMI';
import { BloodPressure } from './pages/BloodPressure';
import { Vitals } from './pages/Vitals';
import { SpO2 } from './pages/SpO2';
import { Temperature } from './pages/Temperature';
import { Diabetes } from './pages/Diabetes';
import { Risk } from './pages/Risk';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/ecg" element={<ECG />} />
          <Route path="/bmi" element={<BMI />} />
          <Route path="/bp" element={<BloodPressure />} />
          <Route path="/vitals" element={<Vitals />} />
          <Route path="/spo2" element={<SpO2 />} />
          <Route path="/temperature" element={<Temperature />} />
          <Route path="/diabetes" element={<Diabetes />} />
          <Route path="/risk" element={<Risk />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
