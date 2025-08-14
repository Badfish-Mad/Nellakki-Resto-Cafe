import { db } from './firebase'
import { addDoc, arrayUnion, collection, doc, getDoc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where, getDocs } from 'firebase/firestore'
import type { Coordinate, TrailRoute, UserProfile, Group, Pin } from '../types'
import { geohashForLocation, geohashQueryBounds } from 'geofire-common'
import { v4 as uuidv4 } from 'uuid'

export async function upsertUserPresence(params: { uid: string; profile: Partial<UserProfile>; location?: Coordinate | null }) {
	const { uid, profile, location } = params
	const ref = doc(db, 'users', uid)
	const data: Partial<UserProfile & { geohash: string | null }> = {
		...profile,
		isOnline: true,
		lastActive: Date.now(),
	}
	if (location) {
		data.currentLocation = location
		data.geohash = geohashForLocation([location.lat, location.lng])
	}
	await setDoc(ref, data, { merge: true })
}

export async function createRoute(params: { ownerUid: string; title: string; type: TrailRoute['type']; isLive?: boolean }) {
	const shareCode = uuidv4().slice(0, 8)
	const ref = await addDoc(collection(db, 'routes'), {
		ownerUid: params.ownerUid,
		title: params.title,
		type: params.type,
		points: [],
		createdAt: serverTimestamp(),
		isLive: params.isLive ?? false,
		shareCode,
	} satisfies Omit<TrailRoute, 'id' | 'createdAt'> & { createdAt: any })
	return { id: ref.id, shareCode }
}

export async function appendRoutePoint(routeId: string, point: Coordinate) {
	const ref = doc(db, 'routes', routeId)
	await updateDoc(ref, { points: arrayUnion(point) })
}

export async function setRouteLive(routeId: string, isLive: boolean) {
	const ref = doc(db, 'routes', routeId)
	await updateDoc(ref, { isLive })
}

export function listenRouteByShareCode(shareCode: string, cb: (route: (TrailRoute & { id: string }) | null) => void) {
	const q = query(collection(db, 'routes'), where('shareCode', '==', shareCode))
	return onSnapshot(q, (snap) => {
		if (snap.empty) {
			cb(null)
			return
		}
		const d = snap.docs[0]
		cb({ id: d.id, ...(d.data() as Omit<TrailRoute, 'id'>) })
	})
}

export function listenNearbyUsers(center: { lat: number; lng: number }, radiusInM: number, cb: (users: (UserProfile & { id: string })[]) => void) {
	const bounds = geohashQueryBounds([center.lat, center.lng], radiusInM)
	const unsubscribes = bounds.map((b) => {
		const q = query(collection(db, 'users'), where('geohash', '>=', b[0]), where('geohash', '<=', b[1]))
		return onSnapshot(q, () => {
			// We will re-fetch all bounds and merge below to keep it simple
			void 0
		})
	})
	// Consolidated fetch on interval; simple approach for prototype
	const interval = setInterval(async () => {
		const results: (UserProfile & { id: string })[] = []
		for (const b of bounds) {
			const q = query(collection(db, 'users'), where('geohash', '>=', b[0]), where('geohash', '<=', b[1]))
			const snap = await getDocs(q)
			snap.forEach((d) => results.push({ id: d.id, ...(d.data() as UserProfile) }))
		}
		cb(results)
	}, 4000)
	return () => {
		unsubscribes.forEach((u) => u())
		clearInterval(interval)
	}
}

export async function createSosAlert(params: { uid: string; location: Coordinate; note?: string }) {
	const id = uuidv4().slice(0, 10)
	await setDoc(doc(db, 'sosAlerts', id), {
		uid: params.uid,
		location: params.location,
		note: params.note ?? null,
		createdAt: serverTimestamp(),
		active: true,
	})
	return id
}

export async function getRouteById(routeId: string) {
	const snap = await getDoc(doc(db, 'routes', routeId))
	if (!snap.exists()) return null
	return { id: snap.id, ...(snap.data() as Omit<TrailRoute, 'id'>) }
}

export async function appendRoutePhoto(routeId: string, photoUrl: string) {
	const ref = doc(db, 'routes', routeId)
	await updateDoc(ref, { photos: arrayUnion(photoUrl) })
}

export async function createPin(params: { ownerUid: string; coordinate: Coordinate; title: string; description?: string; photoUrl?: string; routeId?: string | null }) {
	const geohash = geohashForLocation([params.coordinate.lat, params.coordinate.lng])
	const ref = await addDoc(collection(db, 'pins'), {
		ownerUid: params.ownerUid,
		coordinate: params.coordinate,
		title: params.title,
		description: params.description ?? null,
		photoUrl: params.photoUrl ?? null,
		createdAt: serverTimestamp(),
		routeId: params.routeId ?? null,
		geohash,
	} satisfies Omit<Pin, 'id' | 'createdAt'> & { createdAt: any })
	return ref.id
}

export function listenNearbyPins(center: { lat: number; lng: number }, radiusInM: number, cb: (pins: (Pin & { id: string })[]) => void) {
	const bounds = geohashQueryBounds([center.lat, center.lng], radiusInM)
	// Simple polling to merge all bounds
	const interval = setInterval(async () => {
		const results: (Pin & { id: string })[] = []
		for (const b of bounds) {
			const q = query(collection(db, 'pins'), where('geohash', '>=', b[0]), where('geohash', '<=', b[1]))
			const snap = await getDocs(q)
			snap.forEach((d) => results.push({ id: d.id, ...(d.data() as Omit<Pin, 'id'>) }))
		}
		cb(results)
	}, 4000)
	return () => clearInterval(interval)
}

export async function createGroup(params: { name: string; ownerUid: string }) {
	const ref = await addDoc(collection(db, 'groups'), {
		name: params.name,
		ownerUid: params.ownerUid,
		memberUids: [params.ownerUid],
		createdAt: serverTimestamp(),
	})
	return ref.id
}

export async function addMemberToGroup(groupId: string, uid: string) {
	const ref = doc(db, 'groups', groupId)
	await updateDoc(ref, { memberUids: arrayUnion(uid) })
}

export function listenGroup(groupId: string, cb: (group: (Group & { id: string }) | null) => void) {
	const ref = doc(db, 'groups', groupId)
	return onSnapshot(ref, (snap) => {
		if (!snap.exists()) return cb(null)
		cb({ id: snap.id, ...(snap.data() as Omit<Group, 'id'>) })
	})
}