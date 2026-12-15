# Rue du Lavoir

[Open the interactive site study](https://bramvr.github.io/autreville-gites/)

Four adjoining gîtes in Autréville-Saint-Lambert, Meuse. Select a door or a name to inspect an entrance and garden. Switch floors to isolate a furnished cutaway. Estate returns to all four homes on that floor. Area locates the building and neighbouring farms in the village. Drag to orbit, pinch or scroll to zoom, or focus the canvas and use the arrow and plus/minus keys. The house mark resets the presentation.

The exterior opens on the first rendered frame. Surface images fill in as they arrive. Phones use lighter trees, shadows and textures. Interior models and the area map load on demand. If the scene fails to start, use **Try again** or open the property photos.

## Checking the surroundings

Choose **Area → 3D surroundings** for a wider view of Rue du Lavoir, the meadow and the neighbouring buildings. Orbit or zoom in to follow the lane. Reset camera returns to the farmhouse. The numbered pins hide at distance to keep the junction visible. **Area** retains the original aerial view for comparison.

- [IGN BD TOPO](https://geoservices.ign.fr/bdtopo) roads and building footprints from [Géoplateforme](https://data.geopf.fr/wfs/ows?SERVICE=WFS&REQUEST=GetCapabilities), layers `BDTOPO_V3:troncon_de_route` and `BDTOPO_V3:batiment`. The WFS query bounds in EPSG:2154 were 853798, 6941991, 854328, 6942521. The lane junction and farm access tracks were adjusted against the [orthophoto](https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:2154&BBOX=853813,6942006,854313,6942506&WIDTH=2500&HEIGHT=2500&FORMAT=image/jpeg). The front paths are estimated. The rendered road mask uses the same terrain triangles as the fields.
- IGN LiDAR HD terrain and height-above-ground rasters at 0.5 m in the same 500 m square as the orthophoto. The exterior terrain uses 1 m spacing near the house, 4 m farther away. Coarse brightness and colour samples from the orthophoto distinguish pale farmyards from pasture. The model samples local canopy peaks outside buffered roofs and lanes, with nearby trees checked against the scan and photos. One crown can represent multiple trees. The unsurveyed details include trunk positions, hedge edges and exact road widths.
- `src/surroundings.json` stores road widths, polylines and surface types, followed by building footprints with roof elevation relative to the origin, roof rise and colour index, then canopy centres with height and radius. Distant buildings retain the footprint with simple gabled or flat roofs. Beyond 39 m the trees use shared low-polygon crowns. Data accessed December 2026 under the [Open Licence](https://www.etalab.gouv.fr/licence-ouverte-open-licence/).

## Garden windows and roadside wall

Viewed from the gardens, the [terrace on the right](https://2032fa7ffe.clvaw-cdnwnd.com/7bb48883d5649e1f70f37d473eebf276/200000108-def30def32/WhatsApp%20Image%202025-12-30%20at%2014.29.24.jpeg?ph=2032fa7ffe) has one small upper window with diamond glazing. [Maison des Voisins](https://2032fa7ffe.clvaw-cdnwnd.com/7bb48883d5649e1f70f37d473eebf276/200000145-4d74c4d74e/download_original%20%2829%29.jpeg?ph=2032fa7ffe) has a narrow opening just above the tiles and a smaller one higher up near the barn. The stepped eaves and canopy slopes follow the IGN roof scan. The frame sizes and positions are estimates from the photographs. The assignment of the right-hand terrace to the private home remains provisional.

The same terrace photo shows an ivy-covered wall on the right. From the terrace to the bend, a narrow line of IGN LiDAR returns follows the lane for about 14 m. Three metres out from the terrace, the top including ivy is near 181.05 m IGN69. Ground returns put the lane near 179.59 m and the garden near 178.97 m. That gives about 1.5 m of height from the lane and 2.1 m from the garden. Farther on, the returns widen into vegetation. The model shows planting there. The exact end, coping and thickness are estimates.

## Reading the interiors

Select **Ground floor** or **Upstairs**, then a gîte. **Photo evidence** explains which details support the layout and links directly to the original views. The street is at the bottom of the reset cutaway. Select **Estate** to compare all four. The [interior study](INTERIORS.md) records the remaining uncertainties and checks for a visit.

## Sun and seasons

Open **Sun & seasons** in Exterior. Pick a season or a date, drag the chart through 24 hours, or jump to sunrise, solar noon or sunset. Play runs a sunrise-to-sunset cycle in 24 seconds. Now samples the current time in France. To compare terraces, choose a gîte, use View garden and select the other gîtes in turn. The time stays fixed while paused. The default is 21 June at 16:00 in the current year.

Winter and dates from December through February show settled snow on fields, roofs, hedges and exposed terraces. Lanes and entrances appear cleared. These are illustrative conditions. Snow depth, weather and road clearance at the property may differ.

[SunCalc 2.1.4](https://github.com/mourner/suncalc) calculates solar elevation, azimuth and horizon events at 49.560874° N, 5.128732° E. Times follow Europe/Paris including 23- and 25-hour days. We subtract the local 1.545° Lambert-93 meridian convergence from true azimuth before mapping the sun into the scene. The arc shows elevation over elapsed time. The labels show French clock time. The calculation runs in the browser.

This is a clear-sky simulation. The rising and setting times use a level horizon. Local hills, weather and undocumented obstructions may affect actual light. Trunk positions, seasonal growth, lawn colour, window glow and shadow detail are approximate. Dynamic shadows focus on the estate. Cutaways use neutral lighting. The aerial photograph stays fixed. See docs/suncalc-LICENSE.txt for the library notice.

## Accuracy

An independent architectural illustration. The [seller](https://www.sfeerboerderij.be/) and listings for [L’Autre Maison](https://www.natuurhuisje.be/vakantiehuisje/31928), [Maison des Voisins](https://www.natuurhuisje.be/vakantiehuisje/37931) and [Numéro 15](https://www.natuurhuisje.be/vakantiehuisje/31821) informed the model. Photos stay on the original sites. The 24 m ridge and sloping terrain draw on aerial measurements. Floor plans, partitions, furniture, landscape details, lighting and the private unit’s position are illustrative. No interior measurements or ownership boundaries have been verified. ZA 174 is a candidate for the lease based on proximity and area only.

## Geometry and sources

- [IGN LiDAR HD](https://geoservices.ign.fr/lidarhd), tile 0854_6943, acquired April 2025. Local terrain from classified ground samples, smoothed near the foundation and terraces. Local origin in Lambert-93 / IGN69 is (854063, 6942256, 178) metres. For east and north offsets E and N, model X = −0.342 E − 0.94 N and Z = −0.94 E + 0.342 N. Y is height above the origin.
- [IGN Géoplateforme](https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities) orthophotography and elevation coverage, 1,200 m square centred on the same origin. Heights stored as little-endian signed centimetres, 301 × 301 samples. [DGFiP / Etalab cadastre](https://cadastre.data.gouv.fr/datasets/cadastre-etalab), commune 55018. Public datasets accessed December 2026 under the [Open Licence](https://www.etalab.gouv.fr/licence-ouverte-open-licence/).
- [Poly Haven](https://polyhaven.com/license) CC0 diffuse and normal maps for stone, tiles, grass, gravel and timber. Three.js MIT notice in docs/three-LICENSE.txt.

## Development

Use Node.js, npm and an installed Google Chrome. Run `npm ci`, `npm run build` and `npm test`. The tests serve local files through browser request interception. To smoke-test a deployment, use `npm test -- https://bramvr.github.io/autreville-gites/`. The GitHub Pages source is main, /docs. Commit rebuilt docs/app.js with source changes. The site uses relative asset URLs and WebGL 2.
