# Willowbrook • The Great Valley

Open **Willowbrook.html** from the parent folder in a desktop browser with hardware acceleration. It contains the game, textures, fonts and workers and runs offline. Wait for the first scene to finish loading. Ultra is the default graphics preset.

## Your first ride

1. Press J and choose Courier. Click the current task to walk to Meadow Lane. Press Q near the marker and collect the letters.
2. Press E to mount your bike. Open the atlas with G or N, search for Railway Station and select it. Follow the turn arrow to Eastmere. The distance is measured in a straight line. On foot the same command starts a guided walk.
3. Dismount at the station and press Q to deliver the letters for 55 coins. Visit Market Square to buy a rug or a new jacket. Use I to put on purchases.
4. Select Meadow Cottage in the journal to go home. Press Q at the door to enter, then Q inside for storage, sleep or the exit. Furnishings appear automatically.

## The valley

The survey spans 544 × 528 metres including waterways. Willowbrook retains its 16 destinations. Eight surrounding regions each add eight places, for 80 in all. Use the atlas search and region filter, zoom with the controls and drag to pan.

| Region | Things to try |
| --- | --- |
| Pinecrest Mountains | Photograph Silverfall Waterfall and ride up to the summit. |
| Lakeside | Press Q at Bluewater Lake to row. Use W and S for power, A and D to steer and Q to dock. |
| Eastmere | Visit the railway station, bakery and bicycle workshop. |
| Whispering Woods | Look for the ancient oak, deer meadow and watermill. |
| Rosewood Countryside | Follow the farm job through the berry fields to the pumpkin patch. |
| Stonehaven | Explore the castle ruins, watchtower and library. |
| Willow Coast | Ride past the seafront and take a postcard photo. |
| Misty Highlands | Find the observatory and explore the highland roads. |

The surveyed network totals about 8.17 km including village lanes, approaches and footpaths. The game models 64 extra houses along these routes. These are scenery. Public entrances and your home offer an action when you approach on foot. The station train and moored cutters are scenery too. Use Bluewater Lake to launch the rowing boat.

Open [the field gallery](../checks/Gallery.html) to preview the surrounding regions. Try `?start=station`, `?start=falls`, `?start=stars` or `?start=arcade` to begin directly at a stop.

## Village life

- Q or the context button opens nearby actions on foot. Visit residents, benches and public buildings. The 28 enterable buildings share six room layouts with additional furnishings and displays selected for each location.
- The journal shows visits, regional photo stamps and eight paid jobs. Most jobs involve completing actions at successive destinations. The photography job uses the camera. You can cancel a job in the journal without a penalty.
- Start with 100 coins. Food gives a temporary energy boost. Plant bought seeds outdoors on foot in the woods, countryside, highlands or coast. Your most recent 32 plantings persist.
- Escape cancels navigation or opens the pause menu. A full day lasts 48 minutes. You can hold the clock, change weather, toggle automatic weather, enable performance statistics or select a graphics preset. Choose Save and reload to apply graphics changes.
- Progress saves locally every few seconds, after transactions and on leaving. The game imports the original visit record if it is available in the same browser storage. Keep the same file path or server address and browser profile. A moved file, private browsing or disabled storage can prevent access to a previous save. Indoor and boating saves resume outside.

## Touring bicycle

Press E or select Ride to mount. If you have walked away, the bike is brought to a clear spot alongside you. Use E again to slow to a stop, step off and park. Add `?start=flowers&ride=1` to the address to start with the bicycle at Poppy Common.

- W pedals. Release to coast. Hold Shift with W for a harder effort.
- A and D steer. The arrow keys also work. Drag to orbit or scroll to zoom. The camera returns behind you when riding.
- S brakes. Hold S after stopping to push backwards, or use Space for a firm stop without backing up.
- While moving, press X or tap Hop for a small bunny hop. The rider loads up briefly before lifting the wheels. A new hop needs a fresh press and both tyres back on the road.
- M enables audio. Press C or tap the bell to ring it.
- On a touchscreen use the stick to pedal, steer and brake. The bicycle button mounts and dismounts.
- Selecting a destination while riding gives directions. Entering aerial mode ends the ride.

The 700C touring bike has 44 and 18 tooth sprockets and a five-speed automatic hub. The simulation runs in substeps of at most 1/120 second. It samples the grade under the wheels and models rider effort, gearing, rolling resistance, wind, steering and braking. It assists balance, limits cornering grip and slows for frontal obstacles. At a shallow angle the bike can follow a wall or railing. The rider checks for a clear spot to dismount on either side. Hold S to back away after a stop. The wheels can leave the ground independently over crests and drops. In flight the bike carries its forward momentum. Steering and braking require tyre contact, and rain reduces grip. Hops cannot bypass walls, villagers or water boundaries. There is no crash or damage simulation. The rider uses two-link arm and leg inverse kinematics with a separate grip pose.

## Wind in the valley

Press B or tap the wind icon to cycle through Valley wind, Strong gusts and Light breeze. Press M to hear the leaves and grasses rise and fall with nearby gusts. Look along the road through Poppy Common to see blossom petals, flying ribbons and wind crossing the meadow. Press T for golden hour and H for a clean view.

## South of the village

From Meadow Lane, face away from the stone bridge. Follow the main road uphill through Poppy Common to the summerhouse above the blue flax. For the western loop turn towards the pond and follow the tracks through lavender and cut hay to Honey Farm. The eastern fork leads between Golden Acres and Sunflower Walk, then back to the Red Barn. The crops are walkable scenery. The fields, tracks and buildings use the same survey in farmland.js as the map.

Use G to navigate to any of the 80 landmarks. For a direct start in the countryside append `?start=wildflowers`, `?start=flowers`, `?start=sunflowers`, `?start=wheat`, `?start=lavender`, `?start=apiary`, `?start=barn`, `?start=hill` or `?start=hay` to the game address.

## Explore

- Meet 151 residents, including vendors, shoppers and pairs of neighbours in conversation. Some walkers stop to look around before continuing. Follow a loop over both bridges or explore independently. Approaching each of the 80 landmarks on foot marks it on the map. The visit record stays in this browser when local storage is available.
- Tap the sun on the plaque or press T to switch between Summer day, Golden hour and Moonrise. Each setting changes the sky, shadows and lanterns.
- Open the camera with P or the camera button. Drag to compose, zoom with the buttons or scroll, then use Space or the round shutter. Choose Save photo for the clean view or Save postcard for a print with the place name. Escape closes the preview, then exits the camera. Images are generated on the device.


- Press G or use the folded map. The red arrow shows your location and heading. Select a destination to follow the lanes there on foot. Reopen the map to see the remaining route or change destinations.
- Move, drag the view, tap the walking label or press Escape outside the map to stop the walk.
- Walk with WASD, or use the up and down arrows and turn with the left and right arrows. Hold Shift to run.
- Drag to orbit the traveller. Scroll to adjust the follow distance. The camera moves closer in tight spaces. Movement follows the direction of the view.
- Press V for an aerial view and V again to land. R returns to the opening viewpoint.
- H hides or restores the interface. M toggles ambience and F toggles fullscreen.
- On touch devices, steer with the left thumbstick and drag elsewhere to look around. Tap the mountain button to fly.

## Run or rebuild

The included game.js and software.wasm are already built. Serve this folder with a local web server such as `python3 -m http.server 3000 --bind 127.0.0.1` and visit http://localhost:3000 in a browser with hardware acceleration enabled.

To rebuild the game, use Node 22 or 24 and run `npm ci` followed by `npm run build`. Run `npm run offline` to also produce a single self-contained Willowbrook.html in the parent folder. That command replaces an existing Willowbrook.html there.

## Layout checks

Run `npm test` to sample the ground under each building, check road centerlines and resident circuits and walk routes between every pair of landmarks, plus doorway checks. The expansion suite covers the new bridges, jobs, purchases, weather and save migration. The tests also check character poses, outfit assignments and camera clearance. The shared layout in plan.js drives the terrain, map and route planner.

## Performance and verification

WebGL uses a worker to generate 48 metre terrain sectors beyond the village, prefetches in the direction of travel and releases distant sectors. Trees, ground cover and stones share instanced geometry. The renderer caches shadows, tests water visibility before updating reflections and skips groups entirely hidden inside a building's silhouette. Immutable mesh and texture buffers can release their source data after upload. Navigation uses a road graph and local half-metre pathfinding. Nearby residents share spatial bins for avoidance.

Run `node benchmark.mjs . market expanded auto 25` in this folder with Chrome installed to take a 960 × 540 screenshot and sample frame intervals in the checks folder. Use `../baseline` as the first argument to compare the preserved original build. Use a different label to keep both results. Set the environment variable PLAY_TEST to 1 for controls and interiors, or set TOUR and STANDALONE to 1 for the packaged world tour. The tour moves between camera stops for coverage. It does not measure a continuous ride. Reported memory is the browser's JS heap estimate and excludes dedicated GPU memory.

## Field rendering

- The 4096 × 1024 daylight panorama is tone mapped from Poly Haven’s Kloofendal 48d Partly Cloudy sky. Its orientation follows the daytime sun. The light, fog and shadows respond to the time setting.
- The six transparent wild71–76 layers come from Blender renders of grass, flowers, shrubs and weeds. Their geometry bends in the field wind. The separate wild77 and wild78 textures belong to the close grass and gazania meshes in botanical.json. The geometry is batched by location together with individually modeled grasses and seed heads.
- The crop plots contain both geometry and alpha-tested foliage. Sunflowers use connected rings around the seed disk, textured leaves and tapered stalks. The extra planting is decorative and adds no invisible obstacles to walking routes.

## Graphics

- Dirt and cobbles blend into grass across the width of each shoulder. Cliffs use world-space texture projection on three axes, with moss and weathering. Waterfall sheets follow curved geometry, and sky light changes their colour through the day. These effects, glass reflections, sharpening and indoor light are part of the WebGL path.
- The renderer checks the bounds of fixed scenery after drawing the reflected view. This lets the camera skip whole groups beyond the edges of the screen while keeping their reflections. Pausing and turning on performance statistics shows how a specific device handles a scene.

- The WebGL 2 renderer uses scanned albedo and ambient occlusion, tangent-space surface normals, roughness, sun shadows, river reflections, atmospheric haze, screen-space contact shadows and bloom.
- The paths, paving, masonry and timber use 2048-pixel color maps on capable devices. The other scans use 1024-pixel color maps. All nine sets include 1024-pixel normal and roughness maps. The original plant and building illustration atlases keep their own source resolution.
- A separate WebAssembly renderer runs on devices without accelerated WebGL. It uses the same modeled landscape and 1024-pixel surface layers, with simplified lighting and lower resolution during movement. Performance depends on the CPU. For best results, use a desktop browser with accelerated WebGL 2.
- The assets folder includes all game-ready maps. No texture downloads or API keys are needed to play or rebuild. CREDITS.txt identifies the original Poly Haven scans. The optional bake.cjs utility is for regenerating packed maps from those source files. It uses sharp and expects source JPEGs named with the asset ID, a hyphen, the map name (Diffuse, AO, nor_gl or Rough), then -2k.jpg. This utility is separate from the normal build.
- Three.js licensing is in THREE-LICENSE.txt and the Alegreya font license is in assets/OFL.txt.

## Woodland and resident update

Use the normal entrance to begin at Meadow Lane. The address suffix `?start=market` starts at the entrance to the market facing the fountain. The suffix `?start=pond` starts at the willow pond. Press R to return to the main entrance.

The 151 villagers share nine anatomical models with fitted garments and 15-bone skeletons. Clothing dyes and body proportions vary. Each base character has a full-detail mesh assigned to the nearest matching resident within 13 metres. At close range the renderer uses projected size to select curved subdivision after skinning. The traveller has a separate full-detail rig and carries a travel pack. Distant residents use lighter skinned meshes, generated with `node bake-crowd.mjs` from the original models. The two renderers share this mesh, expression data and materials. See the atelier folder for the character builder and Blender export.

The trees use curved trunks with scanned bark, flared roots, branches, cutout twigs and animated foliage. The forest edge also includes saplings, stones, fern patches and fallen branches. The game uses a separate software path where hardware acceleration is unavailable. Performance depends strongly on the graphics device.


## Inspect individual residents

Open `/residents.html` on the same server for a standalone WebGL 2 inspection view. Select a resident with the arrows, switch between Portrait and Full body, drag to rotate, and scroll to zoom. At high zoom, drag vertically to look at different heights. R resets the lens. The viewer uses the same packed data and skinned high-detail geometry as the village.

Run `npm run viewer` to rebuild cast.js and create the standalone Willowbrook-Resident-Viewer.html. For its village shortcut to work offline, keep Willowbrook.html in the same folder. The viewer works on its own.
