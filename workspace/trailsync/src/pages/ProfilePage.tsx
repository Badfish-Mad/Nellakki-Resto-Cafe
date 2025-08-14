import { useAuth } from '../store/useAuth'

export default function ProfilePage() {
	const { user } = useAuth()
	return (
		<div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
			<h1 className="text-2xl font-semibold mb-4">Profile</h1>
			{user ? (
				<div className="flex items-center gap-4">
					{user.photoURL && <img src={user.photoURL} className="h-16 w-16 rounded-full" />}
					<div>
						<div className="font-semibold">{user.displayName ?? 'Unnamed'}</div>
						<div className="text-neutral-400 text-sm">{user.email}</div>
					</div>
				</div>
			) : (
				<div className="text-neutral-300">Sign in to view your profile.</div>
			)}
		</div>
	)
}