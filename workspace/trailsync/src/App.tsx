import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import Shell from './components/Shell'
import Home from './pages/Home'
import MapPage from './pages/MapPage'
import RoutesPage from './pages/RoutesPage'
import GroupsPage from './pages/GroupsPage'
import ProfilePage from './pages/ProfilePage'
import ShareRoutePage from './pages/ShareRoutePage'
import AuthGate from './components/AuthGate'

export default function App() {
	return (
		<BrowserRouter>
			<Shell>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/map" element={<AuthGate><MapPage /></AuthGate>} />
					<Route path="/routes" element={<AuthGate><RoutesPage /></AuthGate>} />
					<Route path="/groups" element={<AuthGate><GroupsPage /></AuthGate>} />
					<Route path="/profile" element={<AuthGate><ProfilePage /></AuthGate>} />
					<Route path="/share/:code" element={<ShareRoutePage />} />
					<Route path="*" element={<Navigate to="/" replace />} />
				</Routes>
			</Shell>
		</BrowserRouter>
	)
}
