I want to build another web-based game that can be installed as a PWA and played using a Backbone controller. I specifically want to use Sveltekit, TailwindCSS, Three.js, Rapier, etc. This time, I want to build a Superhot clone, where you are in a 3D environment and the fundamenal mechanic is that the 'enemies' and objects (bullets, thrown items, etc.) only move whenever the player moves. So it is a puzzle game where you have to evade enemies and defeat them (by shooting them or picking up and throwing objects like swords, etc.)

I want to use sveltekit and perhaps a complementary three.js library for the 3D work. Please research and determine the best tech stack and direction for us to go to make this project succeed. Consider performance when there are hundreds of different sized items rendered in the world at once, etc. We need to keep it low poly and simple while also being beautiful with simple but delightful animations.

I also want this to be optimized for mobile, so it needs to be a PWA that supports external controllers like the Backbone mobile controller.  And there needs to be a title screen (main menu), and within the game there needs to be a pause menu that (1) allows the player to hide/show onscreen UI controls on mobile (2) allows the user to reset the level, and (3) exit to the main menu / title screen. 


Additional Notes: 

Single Player. Broad support across all modern mobile browsers. Primarily desktop/tablets and also iOS with backbone controller support. Procedurally generated levels and enemies is great as long as the levels are well-designed and scaled in difficulty to the player (so level 1 is easy, level 2 is more difficult, etc.). Perhaps our first "game mode" can be an endless mode where difficult scales over time as the player survives more and more "kills". Having the game work offline via PWA would be great but not required if it's overly difficult to optimize. minimum framerate needs to always be 30 FPS with the ideal being 60 FPS.

