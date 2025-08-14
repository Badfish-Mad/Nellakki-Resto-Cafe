export type Coordinate = {
	lat: number
	lng: number
	accuracy?: number
	altitude?: number | null
	heading?: number | null
	speed?: number | null
	timestamp: number
}

export type UserProfile = {
	uid: string
	displayName: string | null
	photoURL: string | null
	email: string | null
	isOnline: boolean
	lastActive: number
	currentLocation?: Coordinate | null
}

export type RouteType = 'hill' | 'mountain' | 'forest' | 'unknown'

export type TrailRoute = {
	id: string
	ownerUid: string
	title: string
	description?: string
	type: RouteType
	points: Coordinate[]
	createdAt: number
	photos?: string[]
	isLive?: boolean
	shareCode?: string
}

export type Group = {
	id: string
	name: string
	ownerUid: string
	memberUids: string[]
	createdAt: number
	activeRouteId?: string | null
}

export type Pin = {
	id: string
	ownerUid: string
	coordinate: Coordinate
	title: string
	description?: string | null
	photoUrl?: string | null
	createdAt: number
	routeId?: string | null
	geohash?: string
}