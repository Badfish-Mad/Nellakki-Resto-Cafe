import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Coordinate } from '../types'
import { useAuth } from '../store/useAuth'
import { appendRoutePoint, createRoute, setRouteLive, upsertUserPresence, createSosAlert, listenNearbyUsers } from '../lib/firestore'
import { shareOrCopyLink } from '../utils/share'
import PinCreator from '../components/PinCreator'

function FollowUser({ position }: { position: Coordinate | null }) {
	const map = useMap()
	useEffect(() => {
		if (position) {
			map.setView([position.lat, position.lng], Math.max(map.getZoom(), 15))
		}
	}, [position, map])
	return null
}

const userIcon = new L.Icon({
	iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
	shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
	iconAnchor: [12, 41],
	popupAnchor: [1, -34],
	shadowSize: [41, 41],
})

export default function MapPage() {
	const { user } = useAuth()
	const [current, setCurrent] = useState<Coordinate | null>(null)
	const [path, setPath] = useState<Coordinate[]>([])
	const [isRecording, setIsRecording] = useState(false)
	const [routeId, setRouteId] = useState<string | null>(null)
	const [shareCode, setShareCode] = useState<string | null>(null)
	const [status, setStatus] = useState<string | null>(null)
	const [nearby, setNearby] = useState<any[]>([])
	const presenceTimer = useRef<number | null>(null)
	const nearbyUnsub = useRef<null | (() => void)>(null)
	const watchIdRef = useRef<number | null>(null)

	useEffect(() => {
		if (!('geolocation' in navigator)) return
		watchIdRef.current = navigator.geolocation.watchPosition(
			(pos) => {
				const coord: Coordinate = {
					lat: pos.coords.latitude,
					lng: pos.coords.longitude,
					accuracy: pos.coords.accuracy,
					altitude: pos.coords.altitude,
					heading: pos.coords.heading,
					speed: pos.coords.speed,
					timestamp: pos.timestamp,
				}
				setCurrent(coord)
				if (isRecording) setPath((p) => [...p, coord])
				if (isRecording && routeId) appendRoutePoint(routeId, coord).catch(console.error)
				if (user) upsertUserPresence({ uid: user.uid, profile: { displayName: user.displayName, photoURL: user.photoURL, email: user.email }, location: coord }).catch(console.error)
			},
			(err) => {
				console.error(err)
			},
			{ enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 },
		)
		return () => {
			if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current)
		}
	}, [isRecording, routeId, user])

	useEffect(() => {
		if (!user) return
		presenceTimer.current = window.setInterval(() => {
			if (current) upsertUserPresence({ uid: user.uid, profile: { displayName: user.displayName, photoURL: user.photoURL, email: user.email }, location: current }).catch(console.error)
		}, 5000)
		return () => {
			if (presenceTimer.current) window.clearInterval(presenceTimer.current)
		}
	}, [user, current])

	useEffect(() => {
		if (!current) return
		if (nearbyUnsub.current) nearbyUnsub.current()
		nearbyUnsub.current = listenNearbyUsers({ lat: current.lat, lng: current.lng }, 5000, setNearby)
		return () => {
			if (nearbyUnsub.current) nearbyUnsub.current()
		}
	}, [current?.lat, current?.lng])

	const polyline = useMemo(() => path.map((p) => [p.lat, p.lng]) as [number, number][], [path])

	async function handleShareLive() {
		if (!user) return
		try {
			let rid = routeId
			let code = shareCode
			if (!rid || !code) {
				const created = await createRoute({ ownerUid: user.uid, title: 'Live route', type: 'unknown', isLive: true })
				rid = created.id
				code = created.shareCode
				setRouteId(rid)
				setShareCode(code)
			}
			await setRouteLive(rid!, true)
			const url = `${location.origin}/share/${code}`
			await shareOrCopyLink(url)
			setStatus('Share link copied')
			setTimeout(() => setStatus(null), 2000)
		} catch (e) {
			console.error(e)
			setStatus('Failed to share')
			setTimeout(() => setStatus(null), 2000)
		}
	}

	async function handleSos() {
		if (!user || !current) return
		try {
			await createSosAlert({ uid: user.uid, location: current })
			setStatus('SOS sent')
			setTimeout(() => setStatus(null), 2000)
		} catch (e) {
			console.error(e)
			setStatus('Failed to send SOS')
			setTimeout(() => setStatus(null), 2000)
		}
	}

	return (
		<div className="h-[calc(100vh-56px)]">
			{status && <div className="fixed left-1/2 top-[72px] z-[1000] -translate-x-1/2 rounded-md bg-black/70 px-3 py-2 text-sm text-white">{status}</div>}
			<div className="absolute right-4 top-[72px] z-[1000] grid gap-2">
				<button onClick={() => setIsRecording((v) => !v)} className={`inline-flex h-10 items-center rounded-md px-4 font-medium ${isRecording ? 'bg-red-500 text-white' : 'bg-cyan-500 text-neutral-950'}`}>{isRecording ? 'Stop' : 'Record'}</button>
				<button onClick={handleShareLive} className="inline-flex h-10 items-center rounded-md bg-white/10 px-4 font-medium text-white">Share Live</button>
				<button className="inline-flex h-10 items-center rounded-md bg-white/10 px-4 font-medium text-white">Group</button>
				<button onClick={handleSos} className="inline-flex h-10 items-center rounded-md bg-rose-600 px-4 font-medium text-white">SOS</button>
				<div className="rounded-lg border border-white/10 bg-neutral-900/70 p-2 text-xs text-neutral-200 max-w-[220px]">
					<div className="mb-1 font-medium">Nearby users</div>
					<div className="grid gap-1 max-h-40 overflow-auto">
						{nearby.length === 0 ? (
							<div className="text-neutral-400">No one nearby</div>
						) : (
							nearby.map((u) => (
								<div key={u.id} className="flex items-center gap-2">
									{u.photoURL && <img src={u.photoURL} className="h-4 w-4 rounded-full" />}
									<div className="truncate">{u.displayName ?? 'User'}</div>
								</div>
							))
						)}
					</div>
				</div>
			</div>
			<PinCreator current={current} />
			<MapContainer center={[51.505, -0.09]} zoom={13} scrollWheelZoom className="h-full w-full">
				<TileLayer
					attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
					url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
				/>
				{current && <Marker position={[current.lat, current.lng]} icon={userIcon} />}
				{polyline.length > 1 && <Polyline positions={polyline} color="#22d3ee" />}
				<FollowUser position={current} />
			</MapContainer>
		</div>
	)
}