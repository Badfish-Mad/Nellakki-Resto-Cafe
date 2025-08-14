import { useAuth } from '../store/useAuth'

export default function AuthGate({ children }: { children: React.ReactNode }) {
	const { user, isLoading, signIn } = useAuth()

	if (isLoading) {
		return (
			<div className="grid place-items-center h-[calc(100vh-56px)]">
				<div className="text-neutral-400">Loading…</div>
			</div>
		)
	}

	if (!user) {
		return (
			<div className="grid place-items-center h-[calc(100vh-56px)] p-4">
				<div className="w-full max-w-sm rounded-xl border border-white/10 bg-neutral-900/50 p-6">
					<div className="flex items-center gap-2 mb-4">
						<span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500 text-neutral-950 font-bold">TS</span>
						<div className="font-semibold">TrailSync</div>
					</div>
					<h2 className="text-lg font-semibold mb-2">Sign in</h2>
					<p className="text-sm text-neutral-300 mb-4">Continue with Google to start tracking routes and sharing live locations.</p>
					<button onClick={signIn} className="w-full inline-flex h-10 items-center justify-center rounded-md bg-white text-neutral-900 font-medium hover:bg-neutral-200">
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-5 w-5 mr-2"><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.046,8.955,20,20,20c11.046,0,20-8.954,20-20C44,22.659,43.862,21.35,43.611,20.083z"/><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,16.108,18.961,13,24,13c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.139,6.306,14.691z"/><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.191-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.49,5.006C9.588,39.777,16.279,44,24,44z"/><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.186-4.095,5.571c0.001-0.001,0.001-0.001,0.002-0.002l6.191,5.238C36.271,39.503,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/></svg>
						Continue with Google
					</button>
				</div>
			</div>
		)
	}

	return <>{children}</>
}