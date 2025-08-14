import { Link } from 'react-router-dom'

export default function Home() {
	return (
		<div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
			<div className="grid lg:grid-cols-2 gap-8 items-center">
				<div className="space-y-6">
					<h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Ride, hike, and sync your trail in real-time.</h1>
					<p className="text-neutral-300">Record hill, mountain, forest or off-grid routes, share live location with friends and family, add photos, and tap SOS if you need help. Create a ride group to see everyone on the map.</p>
					<div className="flex gap-3">
						<Link to="/map" className="inline-flex h-10 items-center rounded-md bg-cyan-500 px-5 font-medium text-neutral-950 hover:bg-cyan-400">Open Map</Link>
						<a href="https://react.dev" target="_blank" className="inline-flex h-10 items-center rounded-md border border-white/10 px-5 font-medium hover:bg-white/5">Learn more</a>
					</div>
				</div>
				<div className="aspect-video rounded-xl border border-white/10 bg-gradient-to-br from-cyan-500/20 to-fuchsia-500/10" />
			</div>
		</div>
	)
}