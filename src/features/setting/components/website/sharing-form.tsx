'use client';

import { useState } from 'react';
import { useUploadImage } from '@/features/upload/hooks/use-upload';
import { toastUploadError } from '@/libs/toast';
import type { TUpdateSettingRequest } from '@/contracts';
import { SettingsSection } from './settings-section';
import { SharingFields } from './sharing-fields';

/** The picture shown when a link is shared, and the analytics and search console codes */
export function SharingForm() {
	const [files, setFiles] = useState<File[]>([]);
	const [replacing, setReplacing] = useState(false);
	const upload = useUploadImage();

	const prepare = async (values: TUpdateSettingRequest) => {
		if (!files[0]) return values;

		try {
			const res = await upload.mutateAsync({ file: files[0], folder: 'settings' });
			setFiles([]);
			setReplacing(false);

			return { ...values, og_image_url: res.data.url };
		} catch (error) {
			toastUploadError(error, 'OG image');

			return null;
		}
	};

	return (
		<SettingsSection
			busy={upload.isPending}
			prepare={prepare}
			pick={(settings) => ({
				og_image_url: settings.og_image_url ?? '',
				ga_id: settings.ga_id ?? '',
				gtm_id: settings.gtm_id ?? '',
				google_site_verification: settings.google_site_verification ?? '',
			})}
		>
			{({ form, disabled, settings }) => (
				<SharingFields
					form={form}
					isSaving={disabled}
					settings={settings}
					ogImageFiles={files}
					onOgImageFilesChange={setFiles}
					replacingOgImage={replacing}
					onReplacingOgImageChange={setReplacing}
				/>
			)}
		</SettingsSection>
	);
}
