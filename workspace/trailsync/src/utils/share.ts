export async function shareOrCopyLink(url: string) {
	try {
		// @ts-ignore
		if (navigator.share) {
			// @ts-ignore
			await navigator.share({ url })
			return true
		}
	} catch {}
	try {
		await navigator.clipboard.writeText(url)
		return true
	} catch {
		return false
	}
}