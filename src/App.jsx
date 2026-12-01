import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { TeropProvider } from './context/TeropContext';
import AppShell from './components/AppShell';
import ChecklistMobil from './pages/ChecklistMobil';
import BuatOrder from './pages/BuatOrder';
import MasterBarang from './pages/MasterBarang';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TeropProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<ChecklistMobil />} />
              <Route path="/order" element={<BuatOrder />} />
              <Route path="/master" element={<MasterBarang />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TeropProvider>
    </MotionConfig>
  );
}
