# Caramelo Run · Orla E3a static environment candidate

This bundle contains original Caramelo environment geometry and maps derived from E3a, not a copy of a commercial game's assets. The scenery is fictional/artistic, not a navigational geographic model. No dog, animation, camera, human, private recording or music is included.

## Mandatory attribution: palms (CC BY 4.0)
Coconut Palm and Royal Palm by Vinish.dev, https://vinish.dev/free-3d-models/palms ; CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ . Modified: scale/position, axis reflection, LOD decimation, material simplification, mesh combination and use in the Caramelo scene. Source original SHA256: Coconut Palm 6c99b4f91da5ae64f6454ed2017ace22d082088b8b2358863caf40bae0cd45df; Royal Palm 278233be76d6d1702d70e3585ba53c7b47dc6330ef336ff9c3f1a2e68ddb62d1. Carry this attribution in the in-game credits.

## Poly Haven CC0 1.0
https://polyhaven.com/en/license . Rock 01, Aerial Beach 01, Damp Beach Sand, Aerial Grass Rock, Concrete Wall 004, Modular Urban Apartments Facade; Island Tree 02 (high variant only). Sunflowers Pure Sky used only to illuminate proof, not embedded in GLB. See CC0-Source-Manifest.json for original links, SHA256 and official MD5. Derived textures: actual E3 9,876 stone cap polygon raster, source scan microdetail; dry/wet sand PBR atlas, normalized and reflected geometry. Actual E3 beach and water sampled/coarsened, source geometry LOD reduced and merged.

## Copernicus GLO-30 · mandatory attribution and disclaimer (horizon only)
Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.

License: https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf
Original source and hash, crop and source resolution details in Copernicus-GLO30-Attribution.json. Modified measured terrain artistically compressed, displaced, reflected, resampled and decimated. This is NOT CC0; carry the above exact attribution and disclaimer visibly in game credits and accompanying license.

## Original project material
Caramelo original bench, kiosk, furniture, curb, Portuguese pavement geometry, ground and coastal geometry, water normal and foam, procedural bake textures and script. No external commercial videogame material.

## Runtime integration
GLTF Y-up, units meters, +X beach/ocean, front -Z. Chunk exactly Z -16..+16m, clear visual corridor X±5.4, road floor Y0. Use Mobile as baseline: 46,306 tris/18 batches without source high-vertex tree; High contains detailed island tree and should be desktop optional. Both use the same floor pattern (actual E3-derived 6.4m period repeated 5x), real E3 beach/water heightfields with y endpoint seam, decimated palms and facades. Horizon scene once, not per tile. Runtime should animate water UV over time if wanted, no collider or rigid body exported, use game obstacle/collision system. Asset is not playable until engine integration and testing.
