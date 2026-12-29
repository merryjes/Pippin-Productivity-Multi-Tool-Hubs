/* Fixed data: tabs, levels, badges, outfits, icons and the starter lessons. */

export const TABS = [
  ["home", "home", "Room"], ["timer", "timer", "Focus"], ["notes", "notebook", "Notes"],
  ["calendar", "calendar", "Plan"], ["study", "courses", "Courses"], ["flashcards", "flashcards", "Cards"],
  ["quiz", "quiz", "Quiz"], ["inventory", "inventory", "Outfits"], ["settings", "settings", "Settings"]
];

export const LEVELS = [
  { name: "Bunbun", xp: 0 }, { name: "Little Learner", xp: 100 }, { name: "Curious Bun", xp: 300 },
  { name: "Wise Bun", xp: 600 }, { name: "Dreamkeeper", xp: 1000 }
];

export const ACHIEVEMENTS = [
  { id: "first-note", title: "First Page", about: "Create your first note.", check: d => d.notes.some(n => !n.deleted) },
  { id: "first-course", title: "New Subject", about: "Add your first course.", check: d => d.courses.some(c => !c.starter) },
  { id: "first-lesson", title: "Study Begins", about: "Complete your first lesson.", check: d => d.completedLessons.length > 0 },
  { id: "first-session", title: "Focus Mode", about: "Complete a focus session.", check: d => d.completedSessions > 0 },
  { id: "first-reflection", title: "Little Thinker", about: "Write your first reflection.", check: d => d.journal.length > 0 },
  { id: "xp-100", title: "Growing Knowledge", about: "Earn 100 XP.", check: d => d.totalXP >= 100 },
  { id: "xp-300", title: "Curious Mind", about: "Earn 300 XP.", check: d => d.totalXP >= 300 },
  { id: "xp-600", title: "Wise Learner", about: "Earn 600 XP.", check: d => d.totalXP >= 600 }
];

export const OUTFITS = [["pink-bow", "Bow"], ["round-glasses", "Glasses"], ["flower-crown", "Flower crown"], ["bunny-hat", "Hat"]];

export const PET_LINES = ["You're doing great!", "One step at a time.", "I believe in you!", "Sip some water, okay?", "Hehe, that tickles!"];

export const STARTER_COURSE = { id: "starter-course", name: "Study Starter", description: "Sample questions. Delete them any time.", starter: true };

export const STARTER_LESSONS = [
  {
    id: "starter-plants", courseId: "starter-course", title: "How Plants Live",
    content: `Q: What process do plants use to make their own food?
A: Photosynthesis
C: Respiration | Digestion | Evaporation
E: Plants use light energy to turn water and carbon dioxide into sugar, releasing oxygen. Respiration does the opposite job: it breaks sugar down for energy.

Q: Plants release oxygen during photosynthesis.
A: True
E: Splitting water during the light reactions frees oxygen, which leaves through tiny pores in the leaves.

Q: What green pigment captures light in leaves?
A: Chlorophyll
E: Chlorophyll sits inside chloroplasts. It absorbs mostly red and blue light and reflects green, which is why leaves look green.

Q: Roots are the main place where a plant makes sugar.
A: False
E: Roots mostly take in water and minerals and anchor the plant. Sugar is made mainly in the leaves, where the light is.

Q: What are the tiny openings on a leaf called?
A: Stomata
E: Stomata let carbon dioxide in and let oxygen and water vapour out. Each one is opened and closed by a pair of guard cells.`
  },
  {
    id: "starter-body", courseId: "starter-course", title: "The Human Body",
    content: `Q: Which organ pumps blood around the body?
A: Heart
C: Lungs | Liver | Kidney
E: The heart is a muscle with four chambers. The right side sends blood to the lungs and the left side sends it to the rest of the body.

Q: Red blood cells carry oxygen.
A: True
E: They are packed with haemoglobin, a protein that picks up oxygen in the lungs and lets it go in the tissues.

Q: What is the largest organ of the human body?
A: Skin
E: The skin covers and protects everything inside, helps control temperature and lets you feel touch.

Q: Adults have more bones than newborn babies.
A: False
E: Babies start with around 270 bones. Many fuse as they grow, leaving about 206 in an adult.

Q: Which organs filter waste from the blood to make urine?
A: Kidneys
E: The two kidneys filter the blood all day, keeping water and salts in balance and sending waste to the bladder.`
  }
];

/* 12×12 icons: each letter is a palette colour */
export const ICONS = {
  home:["............",".....##.....","....#rr#....","...#rrrr#...","..#rrrrrr#..",".#rrrrrrrr#.","##########..","..#cccccc#..","..#cc##cc#..","..#cc##cc#..","..########..","............"],
  timer:["....####....",".....##.....","...######...","..#cccccc#..",".#cccc#ccc#.",".#cccc#ccc#.",".#cccc###c#.",".#cccccccc#.",".#cccccccc#.","..#cccccc#..","...######...","............"],
  notebook:["..########..",".##yyyyyy#..","..#yyyyyy#..",".##y####y#..","..#yyyyyy#..",".##y####y#..","..#yyyyyy#..",".##y###yy#..","..#yyyyyy#..",".##yyyyyy#..","..########..","............"],
  calendar:["...#....#...",".##########.",".#rr#rr#rr#.",".#rrrrrrrr#.",".##########.",".#cccccccc#.",".#c##cc##c#.",".#cccccccc#.",".#c##ccrrc#.",".#cccccccc#.",".##########.","............"],
  courses:["............",".###....###.",".#gg#..#bb#.",".#ggg##bbb#.",".#ggg##bbb#.",".#ggg##bbb#.",".#ggg##bbb#.",".#ggg##bbb#.","..#gg##bb#..","...######...","............","............"],
  flashcards:["...########.","...#llllll#.",".########l#.",".#cccccc#l#.",".#cccccc#l#.",".#c####c#l#.",".#cccccc#l#.",".#c##ccc###.",".#cccccc#...",".########...","............","............"],
  quiz:["...######...","..#yyyyyy#..",".#yy####yy#.",".#y#....#y#.",".##....#yy#.","......#yy#..",".....#yy#...",".....#y#....","............",".....##.....",".....##.....","............"],
  inventory:["....####....","...#....#...","..########..",".#pppppppp#.",".#pppppppp#.",".##########.",".#ppp##ppp#.",".#ppp##ppp#.",".#pppppppp#.","..########..","............","............"],
  settings:[".....##.....","..##.##.##..","..########..","...##ll##...",".###l..l###.",".###l..l###.","...##ll##...","..########..","..##.##.##..",".....##.....","............","............"],
  star:[".....##.....",".....##.....","....#yy#....","....#yy#....","####yyyy####",".#yyyyyyyy#.","..#yyyyyy#..","...#yyyy#...","..#yy##yy#..","..#y#..#y#..","..##....##..","............"]
};
