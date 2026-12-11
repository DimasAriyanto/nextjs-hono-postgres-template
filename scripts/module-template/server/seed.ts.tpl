import type { TModuleSeed } from '@/types/module';
import { __camel__Repository } from './repository';
import { __camel__Service } from './service';

const SAMPLES = ['First __lower__', 'Second __lower__', 'Third __lower__'];

const seed: TModuleSeed = async () => {
	if ((await __camel__Repository.count()) > 0) return 'skipped, already has data';

	for (const name of SAMPLES) await __camel__Service.create({ name });

	return `${SAMPLES.length} __lowers__`;
};

export default seed;
