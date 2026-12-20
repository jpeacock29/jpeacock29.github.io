// @ts-check
import { defineConfig } from 'astro/config';
import siteImages from './integrations/site-images.mjs';

// Old Hugo addresses that people may still link to.
const oldPaper = (from, to) => [`/publication/${from}`, `/papers/${to}/`];

export default defineConfig({
  site: 'https://www.jacobpeacock.com',
  build: { assets: 'assets' },
  integrations: [siteImages()], // resized photos, the share card, and a check for missing files
  redirects: Object.fromEntries([
    ['/publication', '/papers/'],
    ['/talk', '/talks/'],
    ['/post', '/writing/'],
    oldPaper('e005r06-farm-animal-photos', 'farm-animal-photos-likely'),
    oldPaper('e006r02-which-request-creates-the-most-diet-change', 'request-creates-diet-change'),
    oldPaper('e009r01-measuring-diet-animal-advocacy', 'measuring-change-diet-animal'),
    oldPaper('e013r01-surveying-dining-services-2017-2018', 'surveying-us-college-university'),
    oldPaper('hadrosaurus-foulkii-historic-trail', 'historic-trail'),
    oldPaper('validation-of-the-visionmaker-nyc-hydrological-model', 'validation-visionmaker-nyc-hydrological'),
    oldPaper('amino-acid-dependent-stability-of-aa-trna', 'amino-acid-dependent-stability-acyl'),
    oldPaper('bioinformatic-description-trna-fragments-targets-human-ago2', 'bioinformatic-description-trna-fragments'),
    oldPaper('competition-assays-model-cooperative-binding', 'using-competition-assays-quantitatively'),
    oldPaper('reducing-meat-consumption-animal-welfare-review-meta-analysis-protocol', 'reducing-meat-consumption-appealing'),
    oldPaper('relationship-commitments-production-preregistration', 'impact-corporate-commitments-source'),
    ['/publication/e005r08-description-of-omnibus-survey', '/papers/'],
    ['/publication/northwestern-atlantic-salp-bloom-data-newspaper', '/talks/northwestern-atlantic-salp-blooms/'],
  ]),
});
