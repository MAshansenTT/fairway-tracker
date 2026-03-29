import { HashRouter, Routes, Route } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import RoundSetup from './pages/RoundSetup';
import LiveRound from './pages/LiveRound';
import RoundSummary from './pages/RoundSummary';
import Rounds from './pages/Rounds';
import Stats from './pages/Stats';
import Bag from './pages/Bag';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* Live round has its own full-screen layout */}
        <Route path="/play/:roundId" element={<LiveRound />} />

        {/* All other pages share the bottom nav */}
        <Route
          path="*"
          element={
            <div className="min-h-screen">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/setup/:courseId" element={<RoundSetup />} />
                <Route path="/summary/:roundId" element={<RoundSummary />} />
                <Route path="/rounds" element={<Rounds />} />
                <Route path="/stats" element={<Stats />} />
                <Route path="/bag" element={<Bag />} />
              </Routes>
              <BottomNav />
            </div>
          }
        />
      </Routes>
    </HashRouter>
  );
}
