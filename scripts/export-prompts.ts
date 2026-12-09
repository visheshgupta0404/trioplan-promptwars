import {mkdir,writeFile} from 'node:fs/promises';
import {PROMPTS} from '../src/prompts';
await mkdir('prompts',{recursive:true});
for(const [role,prompt]of Object.entries(PROMPTS))await writeFile(`prompts/${role}.txt`,prompt+'\n');
console.log('Exported exact runtime prompts.');
