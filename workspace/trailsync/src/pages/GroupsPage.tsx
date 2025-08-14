import { useState } from 'react'
import { useAuth } from '../store/useAuth'
import { createGroup } from '../lib/firestore'

export default function GroupsPage() {
	const { user } = useAuth()
	const [groupId, setGroupId] = useState<string>('')
	const [name, setName] = useState('')
	const [status, setStatus] = useState<string | null>(null)

	async function handleCreate() {
		if (!user || !name) return
		try {
			const id = await createGroup({ name, ownerUid: user.uid })
			setGroupId(id)
			setName('')
			setStatus('Group created')
			setTimeout(() => setStatus(null), 1500)
		} catch (e) {
			console.error(e)
			setStatus('Failed')
		}
	}

	return (
		<div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
			<h1 className="text-2xl font-semibold mb-4">Groups</h1>
			<div className="rounded-xl border border-white/10 p-4 bg-neutral-900/50">
				<div className="font-medium mb-2">Create group</div>
				<div className="flex gap-2">
					<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ride name" className="h-9 flex-1 rounded-md bg-white/5 px-2 outline-none" />
					<button onClick={handleCreate} className="inline-flex h-9 items-center rounded-md bg-cyan-500 px-4 text-neutral-950">Create</button>
				</div>
				{status && <div className="mt-2 text-sm text-neutral-300">{status}</div>}
			</div>
			{groupId && (
				<div className="mt-6 rounded-xl border border-white/10 p-4 bg-neutral-900/50">
					<div className="font-medium mb-2">Group ID</div>
					<div className="text-sm text-neutral-300">{groupId}</div>
					<div className="text-sm text-neutral-400 mt-2">Share this ID with fellow riders to join. (Joining UI coming soon)</div>
				</div>
			)}
		</div>
	)
}