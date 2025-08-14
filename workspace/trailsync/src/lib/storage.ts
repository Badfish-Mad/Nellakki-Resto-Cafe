import { storage } from './firebase'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { v4 as uuidv4 } from 'uuid'

export async function uploadPublicFile(file: File, folder: string = 'uploads') {
	const id = uuidv4()
	const fileRef = ref(storage, `${folder}/${id}-${file.name}`)
	await uploadBytes(fileRef, file, { contentType: file.type })
	return await getDownloadURL(fileRef)
}