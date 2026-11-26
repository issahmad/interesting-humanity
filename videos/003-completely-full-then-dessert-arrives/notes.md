# Notes

- Outro sound (2026-11-26): the shared outro's SFX are CC0 uisfx interface cues (pops, ticks, success chime), mixed to about -19 LUFS under the narration level; see remotion/README.md, section Outro sound effects. The finals joined before this have no outro sound: remove `final-youtube.mp4` / `final-facebook.mp4` and re-run `tools/append_outro.sh`.
- Topic: You Are Completely Full. Then Dessert Arrives. Where Did the Extra Room Come From? (sensory-specific satiety)
- Status (2026-11-25): 68 scenes, all 32 Flow clips present in clips/, timeline rebuilt, draft rendered at out/draft.mp4 (450.56 s). Outro appended per platform with `tools/append_outro.sh` (final-youtube.mp4, final-facebook.mp4 next to the draft). Still to do: Stage 4 metadata and thumbnail, fact-check. See scene_plan.md.
- Earlier status: narration generated (2 parts, user's voice clone), 1,240 words, 7:28.6 (448.9 s), about 166 wpm; 68 scenes (32 Flow clips = 210 clip seconds, 36 stills, 100 images incl. 32 end frames).
- Format change for 003: scenes are either a still (Ken Burns motion cues) or a Google Flow clip. Every clip scene has a start frame and an end frame, both generated as stills. See Instructions.txt Stage 3 and the scene plan table.
- Narrator: user's own voice clone, id 8Jc0j92yftRYNAQuFnZg, model eleven_v4. Measured pace on this first clone render: about 166 words per minute (use 166, not 173, when sizing scripts for this voice). Word timings came from ElevenLabs/Whisper alignment in words.json.
- Sources in script: Cabanac 1971, Science (alliesthesia: sugar solution pleasantness falls after glucose); Rolls, Rolls, Rowe and Sweeney 1981, Physiology and Behavior (sensory-specific satiety, eight foods, unexpected second course); Rolls, Rowe et al. 1981 (variety in a meal, four sandwich fillings, about a third more); Rolls, Rowe and Rolls 1982 (pasta shapes about +14%, cream cheese flavours about +15%, colour-only variety no effect); Rolls, Sienkiewicz and Yaxley 1989 (monkey orbitofrontal cortex neurons, selective decline after feeding); O'Doherty et al. 2000 (human orbitofrontal response to smell falls for the food eaten); Sclafani and Springer 1976 (supermarket diet in rats)
- To verify before publishing (all in the script now, check each against the paper abstract):
  1. Cabanac 1971: wording "lost its charm" after a glucose drink is fair; no claim of "unpleasant".
  2. 1981 eight-foods study: that a surprise second course was eaten more when different (Rolls et al. 1981). Confirm the number of foods is eight.
  3. Sandwich study: "about a third more" (variety group vs same-filling group).
  4. 1982: pasta +14%, cream cheese +15%; the "colour-only sweets" null result, find the exact item (chocolate/sweets of different colours).
  5. Monkey neuron study year (late 1980s) and that neurons for non-eaten foods kept firing.
  6. O'Doherty 2000 used smells and humans; "John O'Doherty" is correct.
  7. Sclafani and Springer 1976 foods (cookies, salami, cheese, chocolate) and "far more weight".
  8. "Barbara Rolls" was at Oxford in 1981.
- Avoided on purpose: sausage study details, Wansink (credibility), banana/vanilla specifics.
- Chosen for being uncommon and instantly relatable (see Instructions.txt Stage 1 topic rules).

## Image prompt locks

Pasted word for word into every prompt the thing appears in. `image_prompts.txt` is generated from these by a script, so edit both together if a lock ever changes. Every prompt opens with the style anchor and ends with the style lock (below). Hero, extras and scientist are the video 002 locks unchanged; brain is the 002 lock.

- **Style anchor:** Hand-drawn 2D flat cartoon, tapered brush-pen outlines in deep ink navy #1E2240 (never black), flat color fills printed slightly off-register so each fill sits a little down-right of its outline, slightly wobbly imperfect lines with small gaps at joints, rounded corners everywhere,
- **Style lock:** strict palette only: ink navy #1E2240, cream #FFF3DC, tomato #FF5B45, mustard #FFB81C, teal #12A594, violet #6E4BEB, blush #FFB5A7, sky #9ADBF0, sand #D9A66B, no text, no letters, no numbers, no arrows, no speech or thought bubbles, no pure black, no pure white, no gradients, no shadows, no textures, no photorealism, no 3D, 16:9 aspect ratio.
- **Hero:** the hero: a cartoon character with a tall rounded-square mustard head (not a circle) tilted slightly to one side, three short ink-navy cowlick strokes on top, two tall white oval eyes with small navy pupils, thick tapered navy eyebrows floating above the eyes, a small navy line mouth, a short bean-shaped violet torso with a narrow waist, long thin curvy noodle arms and legs in the exact same flat violet as the torso, violet mitten hands with no fingers, oversized rounded tomato sneakers, the whole body below the head one flat violet with no skin tone and no clothes unless a costume is stated
- **Belt (hero costume):** wearing a chunky tomato belt with a mustard square buckle around the narrow waist
- **Forager wrap (hero costume):** wearing a simple sand animal-skin wrap with a zigzag hem over the violet torso
- **Extras:** extras built the same way, with the whole body below the head one flat violet or teal (arms, legs and mitten hands the same color as the torso), but with no cowlick, blush or sky heads, plain cream shoes
- **Friend:** the friend: extras built the same way, with the whole body below the head one flat violet or teal (arms, legs and mitten hands the same color as the torso), but with no cowlick, blush or sky heads, plain cream shoes, this one with a blush head and a teal body
- **Volunteer:** the volunteer: extras built the same way, with the whole body below the head one flat violet or teal (arms, legs and mitten hands the same color as the torso), but with no cowlick, blush or sky heads, plain cream shoes, this one with a blush head and a violet body
- **Scientist:** a scientist: a cartoon character with a tall rounded-square sky-colored head (not a circle) tilted slightly to one side, no cowlick, two tall white oval eyes with small navy pupils, thick tapered navy eyebrows floating above the eyes, a small navy line mouth, a long cream lab coat over a short bean-shaped violet torso, curvy noodle arms and legs, violet mitten hands with no fingers, plain cream shoes
- **Waiter:** the waiter: a cartoon character with a tall rounded-square blush head (not a circle) tilted slightly to one side, no cowlick, two tall white oval eyes with small navy pupils, thick tapered navy eyebrows floating above the eyes, a small navy line mouth, a navy bow tie, a cream apron over a short bean-shaped teal torso, curvy noodle arms and legs in the same flat teal, teal mitten hands with no fingers, plain cream shoes
- **Stomach character:** the stomach: a chunky bean-shaped blush cartoon stomach with a wobbly navy outline, one thick navy squiggle line across its middle and one small hard-edged cream highlight blob, with two tall white oval eyes with small navy pupils, thick tapered navy eyebrows floating above the eyes, a small line mouth, short curvy noodle arms and legs with mitten hands with no fingers
- **Brain character:** the brain: a chunky blush cartoon brain with wobbly navy fold lines and one small hard-edged cream highlight blob, with two tall white oval eyes with small navy pupils, thick tapered navy eyebrows floating above the eyes, a small line mouth, curvy noodle arms with mitten hands with no fingers
- **Appetite blob:** an appetite blob: a chunky rounded blob with two tall white oval eyes with small navy pupils, thick tapered navy eyebrows floating above the eyes, a small navy line mouth, short stubby noodle arms with mitten hands with no fingers, no legs, one small hard-edged cream highlight blob
- **Monkey:** the monkey: a chunky sand-colored cartoon monkey with a round cream face patch, two round sand ears, two tall white oval eyes with small navy pupils, thick tapered navy eyebrows floating above the eyes, a small navy line mouth, a long curly sand tail, curvy noodle arms and legs, mitten hands with no fingers
- **Lab rat:** the lab rat: a chunky rounded cream cartoon rat with two round blush ears, a small blush nose, a long thin blush tail, two tall white oval eyes with small navy pupils, thick tapered navy eyebrows floating above the eyes, a small navy line mouth, short stubby noodle arms with mitten hands with no fingers
- **Restaurant:** the restaurant: a flat cream wall with one small round mustard lamp hanging from the ceiling and a flat teal floor strip along the bottom
- **Table:** a chunky sand dining table with four short legs
- **Chair:** a small chunky teal chair with four short legs
- **Dinner plate:** a chunky round cream dinner plate with a thick navy outline and a smaller inner ring line
- **Dessert menu:** the dessert menu: a chunky upright rectangular tomato menu folder with a small cream cupcake shape on the cover and one small hard-edged cream highlight blob
- **Chocolate cake slice:** a chunky wedge slice of chocolate cake with a sand sponge, a thick wobbly navy frosting layer on top, one tomato cherry and one small hard-edged cream highlight blob
- **Spaghetti:** a chunky mound of mustard spaghetti with a tomato sauce blob on top
- **Tiramisu:** a chunky square slice of tiramisu with alternating cream and sand layers and three small navy dots on top
- **Turkey:** a chunky roast turkey in sand with two tomato drumsticks
- **Stuffing bowl:** a chunky teal bowl of mustard stuffing crumbs
- **Sugar cup:** a chunky small cream cup with a thick navy outline filled to the brim with sky-colored sugar liquid and one small hard-edged cream highlight blob
- **Glucose glass:** a chunky tall cream glass with a thick navy outline filled with mustard-colored glucose drink and one thin navy straw
- **Lab:** the lab: a flat solid teal wall with a few cream bubble circles and a flat sand floor strip along the bottom
- **Lab bench:** a chunky sand lab bench with four short legs
- **Wall switch:** a chunky rounded cream wall switch plate with a thick navy outline, one tomato lever and one round mustard lamp above it
- **Berry bush:** a round chunky teal bush covered in small tomato berries, with one small hard-edged cream highlight blob
- **Outdoor background:** a flat sky background with a thick wobbly teal ground strip along the bottom with three tiny ink tufts
- **Supermarket shelf:** a supermarket shelf: a chunky flat teal shelf unit with three shelves holding rows of chunky rounded snack bags in tomato, mustard, violet, sky and blush, each with one small hard-edged cream highlight blob
- **Candy bag:** a chunky rounded cream candy bag with a thick navy outline, overflowing with six round candies in tomato, mustard, teal, violet, blush and sky
- **Buffet table:** a long chunky sand buffet table with six chunky trays in tomato, mustard, teal, violet, sky and blush, each tray heaped with a different flat-colored mound of food
- **Key:** a chunky mustard key with a round head and two square teeth
- **Neuron bulb:** a chunky round bulb on a short navy stem
- **Brain scanner:** a chunky teal brain scanner ring like a big donut standing on its edge, on a chunky sand bed
- **Spike monitor:** a chunky square teal monitor with a cream screen showing one thick mustard zigzag spike line
- **Oxford building:** a chunky flat cream building with a round sand dome roof and four plain cream columns

Notes: character locks are wrapped in parentheses inside prompts. Background rule: restaurant scenes use the cream wall; lab and biology use solid teal; foraging uses sky + teal ground strip; the neuron scene (s041) uses violet with cream star-dots; the off-switch scene (s050) uses sand. One scene (s026) is a deliberate exception to the no-new-object end-frame rule: the cake appears inside the opened door.
