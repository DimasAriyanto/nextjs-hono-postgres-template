/** Turns a pasted address into something that can be played */
export function videoSource(url: string): { kind: 'embed' | 'file'; url: string } | null {
	if (!url) return null;

	const youtube = url.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/i);
	if (youtube) return { kind: 'embed', url: `https://www.youtube-nocookie.com/embed/${youtube[1]}` };

	const vimeo = url.match(/^https?:\/\/(?:www\.|player\.)?vimeo\.com\/(?:video\/)?(\d+)/i);
	if (vimeo) return { kind: 'embed', url: `https://player.vimeo.com/video/${vimeo[1]}` };

	return { kind: 'file', url };
}
