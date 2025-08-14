import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { MapContainer, TileLayer, Polyline, Marker } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { listenRouteByShareCode } from '../lib/firestore'
import type { Coordinate, TrailRoute } from '../types'

const userIcon = new L.Icon({
	iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
	shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
	iconAnchor: [12, 41],
	popupAnchor: [1, -34],
	shadowSize: [41, 41],
})

export default function ShareRoutePage() {
	const { code } = useParams<{ code: string }>()
	const [route, setRoute] = useState<(TrailRoute & { id: string }) | null>(null)

	useEffect(() => {
		if (!code) return
		return listenRouteByShareCode(code, setRoute)
	}, [code])

	const path = (route?.points ?? []) as Coordinate[]
	const polyline = useMemo(() => path.map((p) => [p.lat, p.lng]) as [number, number][], [path])
	const center = polyline[polyline.length - 1] ?? [51.505, -0.09]

	return (
		<div className="h-[calc(100vh-56px)]">
			<MapContainer center={center as [number, number]} zoom={13} scrollWheelZoom className="h-full w-full">
				<TileLayer
					attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
					url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
				/>
				{polyline.length > 1 && <Polyline positions={polyline} color="#22d3ee" />}
				{polyline.length > 0 && <Marker position={polyline[polyline.length - 1]} icon={userIcon} />}
			</MapContainer>
		</div>
	)
}