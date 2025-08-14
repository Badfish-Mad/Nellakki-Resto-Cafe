import { create } from 'zustand'
import { onAuthStateChanged } from 'firebase/auth'
import type { User } from 'firebase/auth'
import { auth, signInWithGooglePopup, signOutUser } from '../lib/firebase'

interface AuthState {
	user: User | null
	isLoading: boolean
	signIn: () => Promise<void>
	signOut: () => Promise<void>
}

export const useAuth = create<AuthState>((set) => {
	// subscribe once
	onAuthStateChanged(auth, (user) => {
		set({ user, isLoading: false })
	})

	return {
		user: null,
		isLoading: true,
		signIn: async () => {
			await signInWithGooglePopup()
		},
		signOut: async () => {
			await signOutUser()
		},
	}
})