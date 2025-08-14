import { useState } from 'react'
import { useAuth } from '../store/useAuth'
import type { Coordinate } from '../types'
import { createPin } from '../lib/firestore'
import { uploadPublicFile } from '../lib/storage'

export default function PinCreator({ current }: { current: Coordinate | null }) {
	const { user } = useAuth()
	const [open, setOpen] = useState(false)
	const [title, setTitle] = useState('')
	const [desc, setDesc] = useState('')
	const [file, setFile] = useState<File | null>(null)
	const [status, setStatus] = useState<string | null>(null)

	async function handleCreate() {
		if (!user || !current || !title) return
		try {
			let photoUrl: string | undefined
			if (file) photoUrl = await uploadPublicFile(file, 'pins')
			await createPin({ ownerUid: user.uid, coordinate: current, title, description: desc || undefined, photoUrl })
			setTitle('')
			setDesc('')
			setFile(null)
			setOpen(false)
			setStatus('Pinned')
			setTimeout(() => setStatus(null), 1500)
		} catch (e) {
			console.error(e)
			setStatus('Failed')
			setTimeout(() => setStatus(null), 1500)
		}
	}

	return (
		<div className="absolute left-4 top-[72px] z-[1000]">
			{status && <div className="mb-2 rounded-md bg-black/70 px-3 py-2 text-sm text-white">{status}</div>}
			{open ? (
				<div className="w-72 rounded-xl border border-white/10 bg-neutral-900/70 p-3 backdrop-blur">
					<div className="mb-2 font-medium">New Pin</div>
					<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="mb-2 h-9 w-full rounded-md bg-white/5 px-2 outline-none" />
					<textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description (optional)" className="mb-2 h-16 w-full rounded-md bg-white/5 p-2 outline-none" />
					<input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mb-2 text-sm" />
					<div className="flex gap-2">
						<button onClick={handleCreate} className="inline-flex h-9 items-center rounded-md bg-cyan-500 px-4 text-neutral-950">Save</button>
						<button onClick={() => setOpen(false)} className="inline-flex h-9 items-center rounded-md bg-white/10 px-4 text-white">Cancel</button>
					</div>
				</div>
			) : (
				<button onClick={() => setOpen(true)} disabled={!user || !current} className="inline-flex h-10 items-center rounded-md bg-white/10 px-4 font-medium text-white disabled:opacity-50">Pin place</button>
			)}
		</div>
	)
}