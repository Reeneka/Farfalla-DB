import fs from 'node:fs';

export const D = new Function(fs.readFileSync('public/data.js', 'utf-8') + '\n;return D;')();
export const LABEL = { Sr: 'SR', Ssr: 'SSR', Ur: 'UR', Energy: 'EN', Agility: 'Agile', FrontBack: 'Flex', IntelligenceAttacker: 'EN Attacker', PhysicalAttacker: 'Phys Attacker' };
