import { Link } from 'react-router-dom'
import { useAuth } from '../store/useAuth'

export default function Shell({ children }: { children: React.ReactNode }) {
	const { user, signOut, signIn, isLoading } = useAuth()
	return (
		<div className="min-h-full flex flex-col">
			<header className="sticky top-0 z-40 backdrop-blur border-b border-white/10 bg-neutral-950/70">
				<div className="mx-auto max-w-6xl px-4 sm:px-6 flex h-14 items-center justify-between">
					<Link to="/" className="flex items-center gap-2 font-semibold">
						<span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500 text-neutral-950 font-bold">TS</span>
						<span>TrailSync</span>
					</Link>
					<nav className="flex items-center gap-4 text-sm text-neutral-300">
						<Link to="/map" className="hover:text-white">Map</Link>
						<Link to="/routes" className="hover:text-white">Routes</Link>
						<Link to="/groups" className="hover:text-white">Groups</Link>
						<Link to="/profile" className="hover:text-white">Profile</Link>
						<div className="ml-2 h-6 w-px bg-white/10" />
						{isLoading ? (
							<span className="text-neutral-400">…</span>
						) : user ? (
							<button onClick={signOut} className="inline-flex items-center gap-2 hover:text-white">
								{user.photoURL && <img src={user.photoURL} alt="avatar" className="h-6 w-6 rounded-full" />}
								<span>Sign out</span>
							</button>
						) : (
							<button onClick={signIn} className="inline-flex h-8 items-center rounded-md bg-white text-neutral-900 px-3 text-xs font-medium hover:bg-neutral-200">Sign in</button>
						)}
					</nav>
				</div>
			</header>
			<main className="flex-1">
				{children}
			</main>
		</div>
	)
}