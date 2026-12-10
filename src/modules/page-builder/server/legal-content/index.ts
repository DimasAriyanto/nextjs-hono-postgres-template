/** The pages every site links to from its footer and sign-in screens, with starting texts */
import { aboutContentHtmlEn, aboutContentHtmlId } from './about';
import { privacyPolicyHtmlEn, privacyPolicyHtmlId } from './privacy-policy';
import { termsOfServiceHtmlEn, termsOfServiceHtmlId } from './terms-of-service';

export const LEGAL_PAGES = [
	{ key: 'about_content', slug: 'about', title: { id: 'Tentang Kami', en: 'About Us' }, html: { id: aboutContentHtmlId, en: aboutContentHtmlEn } },
	{ key: 'privacy_policy', slug: 'privacy-policy', title: { id: 'Kebijakan Privasi', en: 'Privacy Policy' }, html: { id: privacyPolicyHtmlId, en: privacyPolicyHtmlEn } },
	{ key: 'terms_of_service', slug: 'terms-of-service', title: { id: 'Syarat & Ketentuan', en: 'Terms of Service' }, html: { id: termsOfServiceHtmlId, en: termsOfServiceHtmlEn } },
] as const;
