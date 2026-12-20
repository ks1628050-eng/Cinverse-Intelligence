import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ExploreUniverses from './pages/ExploreUniverses.jsx';
import UniverseDetail from './pages/UniverseDetail.jsx';
import TimelineExplorer from './pages/TimelineExplorer.jsx';
import Characters from './pages/Characters.jsx';
import CharacterDetail from './pages/CharacterDetail.jsx';
import ConnectionGraph from './pages/ConnectionGraph.jsx';
import AIAssistant from './pages/AIAssistant.jsx';
import ReverseEngineeringLab from './pages/ReverseEngineeringLab.jsx';
import CreatorStudio from './pages/CreatorStudio.jsx';
import MyProjects from './pages/MyProjects.jsx';
import Settings from './pages/Settings.jsx';
import AuthPage from './pages/AuthPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/universes" element={<ExploreUniverses />} />
        <Route path="/universes/:slug" element={<UniverseDetail />} />
        <Route path="/timeline" element={<TimelineExplorer />} />
        <Route path="/characters" element={<Characters />} />
        <Route path="/characters/:id" element={<CharacterDetail />} />
        <Route path="/graph" element={<ConnectionGraph />} />
        <Route path="/assistant" element={<AIAssistant />} />
        <Route path="/lab" element={<ReverseEngineeringLab />} />
        <Route path="/studio" element={<CreatorStudio />} />
        <Route path="/projects" element={<MyProjects />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
