# Rue du Lavoir

[Open the interactive site study](https://bramvr.github.io/autreville-gites/)

Four adjoining gîtes in Autréville-Saint-Lambert, Meuse. Select a door or a name to inspect an entrance and garden. Switch floors to isolate a furnished cutaway. Estate returns to all four homes on that floor. Area locates the building and neighbouring farms in the village. Drag to orbit, pinch or scroll to zoom, or focus the canvas and use the arrow and plus/minus keys. The house mark resets the presentation.

## Accuracy

An independent architectural illustration. The [seller](https://www.sfeerboerderij.be/) and listings for [L’Autre Maison](https://www.natuurhuisje.be/vakantiehuisje/31928), [Maison des Voisins](https://www.natuurhuisje.be/vakantiehuisje/37931) and [Numéro 15](https://www.natuurhuisje.be/vakantiehuisje/31821) informed the model. Photos stay on the original sites. The 24 m ridge and sloping terrain draw on aerial measurements. Floor plans, partitions, furniture, landscape details, lighting and the private unit’s position are illustrative. No interior measurements or ownership boundaries have been verified. ZA 174 is a candidate for the lease based on proximity and area only.

## Geometry and sources

- [IGN LiDAR HD](https://geoservices.ign.fr/lidarhd), tile 0854_6943, acquired April 2025. Local terrain from classified ground samples, smoothed near the foundation and terraces. Local origin in Lambert-93 / IGN69 is (854063, 6942256, 178) metres. For east and north offsets E and N, model X = −0.342 E − 0.94 N and Z = −0.94 E + 0.342 N. Y is height above the origin.
- [IGN Géoplateforme](https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities) orthophotography and elevation coverage, 1,200 m square centred on the same origin. Heights stored as little-endian signed centimetres, 301 × 301 samples. [DGFiP / Etalab cadastre](https://cadastre.data.gouv.fr/datasets/cadastre-etalab), commune 55018. Public datasets accessed December 2026 under the [Open Licence](https://www.etalab.gouv.fr/licence-ouverte-open-licence/).
- [Poly Haven](https://polyhaven.com/license) CC0 diffuse and normal maps for stone, tiles, grass, gravel and timber. Three.js MIT notice in docs/three-LICENSE.txt.

## Development

Use Node.js, npm and an installed Google Chrome. Run `npm ci`, `npm run build` and `npm test`. The tests serve local files through browser request interception. To smoke-test a deployment, use `npm test -- https://bramvr.github.io/autreville-gites/`. The GitHub Pages source is main, /docs. Commit rebuilt docs/app.js with source changes. The site uses relative asset URLs and WebGL 2.
