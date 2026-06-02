import { Route } from 'react-router-dom';
import { App, ZMPRouter, AnimationRoutes, SnackbarProvider } from 'zmp-ui';
import HomePage from './pages/Home';
import WorldPage from './pages/World';
import SkillPage from './pages/Skill';
import ProfilePage from './pages/Profile';

export default function MyApp() {
  return (
    <App>
      <SnackbarProvider>
        <ZMPRouter>
          <AnimationRoutes>
            <Route path="/" element={<HomePage />} />
            <Route path="/world/:code" element={<WorldPage />} />
            <Route path="/skill/:id" element={<SkillPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </AnimationRoutes>
        </ZMPRouter>
      </SnackbarProvider>
    </App>
  );
}
