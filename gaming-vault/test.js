
// ══════════════════════════════════════════════════════════════════
// DATABASE
// ══════════════════════════════════════════════════════════════════
const DB={
  get(k){try{return JSON.parse(localStorage.getItem('nxt_'+k));}catch{return null;}},
  set(k,v){localStorage.setItem('nxt_'+k,JSON.stringify(v));},
  del(k){localStorage.removeItem('nxt_'+k);}
};
// ══════════════════════════════════════════════════════════════════
// GAME DATA — 54 GAMES
// Steam CDN images: https://cdn.cloudflare.steamstatic.com/steam/apps/{APPID}/header.jpg
// Screenshots: https://cdn.cloudflare.steamstatic.com/steam/apps/{APPID}/ss_{hash}.600x338.jpg
// YouTube trailers: confirmed working official trailers
// ══════════════════════════════════════════════════════════════════
const GAMES=[
  // ─── STEAM APP IDs used for CDN images ───
  // Format: header = cdn.cloudflare.steamstatic.com/steam/apps/APPID/header.jpg
  // library_600x900 for portrait covers

  {id:1,title:"Cyberpunk 2077",genre:"RPG",dev:"CD Projekt Red",price:59.99,
    badge:"hot",originalPrice:null,rating:4.8,reviews:124500,year:"2020",
    platform:"PC / PS5 / Xbox",size:"70 GB",appid:1091500,
    ytId:"8X2kIfS6fb8",
    screens:["ss_00af2b88e2bfba9b8cf76e0ad6a1cbfef17bedb8","ss_1","ss_2"],
    tags:["Open World","RPG","Cyberpunk","Action","Mature"],
    desc:"Set in Night City — a megalopolis obsessed with power, glamour, and body modification. You play as V, a mercenary outlaw going after a one-of-a-kind implant that is the key to immortality. Featuring deep role-playing, meaningful choices, and a stunning open world."},

  {id:2,title:"Elden Ring",genre:"Action RPG",dev:"FromSoftware",price:59.99,
    badge:"hot",originalPrice:null,rating:4.9,reviews:289000,year:"2022",
    platform:"PC / PS5 / Xbox",size:"50 GB",appid:1245620,
    ytId:"E3Huy2cdih0",
    tags:["Souls-like","Action RPG","Fantasy","Challenging","Open World"],
    desc:"Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring. A vast world where open fields with a variety of situations and dungeons are seamlessly connected. From Hidetaka Miyazaki and George R.R. Martin."},

  {id:3,title:"Red Dead Redemption 2",genre:"Adventure",dev:"Rockstar Games",price:39.99,
    badge:"sale",originalPrice:59.99,rating:4.9,reviews:412000,year:"2018",
    platform:"PC / PS4 / Xbox",size:"112 GB",appid:1174180,
    ytId:"gmA6MrX81z4",
    tags:["Open World","Western","Story Rich","Action","Drama"],
    desc:"America, 1899. The end of the wild west era. After a robbery goes wrong, Arthur Morgan and the Van der Linde gang must flee. A breathtaking epic of loyalty, survival and the loss of the frontier."},

  {id:4,title:"God of War",genre:"Action Adventure",dev:"Santa Monica Studio",price:29.99,
    badge:"new",originalPrice:null,rating:4.8,reviews:180000,year:"2018",
    platform:"PC / PS4 / PS5",size:"45 GB",appid:1593500,
    ytId:"FyIwEFXOcaE",
    tags:["Action","Norse Mythology","Story Rich","Single Player","Adventure"],
    desc:"Kratos now lives in the realm of Norse Gods and monsters. Fighting to survive, he must also teach his son to do the same. An unforgettable journey through awe-inspiring Norse realms."},

  {id:5,title:"The Witcher 3",genre:"RPG",dev:"CD Projekt Red",price:0,
    badge:"free",originalPrice:null,rating:4.9,reviews:598000,year:"2015",
    platform:"PC / PS5 / Xbox / Switch",size:"50 GB",appid:292030,
    ytId:"c0i88t0Kacs",
    tags:["Free","RPG","Fantasy","Open World","Story Rich","Mature"],
    desc:"Play as Geralt of Rivia, a monster hunter for hire. Embark on an epic journey across a vast open world. Winner of over 200 Game of the Year awards — an RPG masterpiece."},

  {id:6,title:"GTA V",genre:"Open World",dev:"Rockstar Games",price:29.99,
    badge:"",originalPrice:null,rating:4.7,reviews:890000,year:"2013",
    platform:"PC / PS5 / Xbox",size:"72 GB",appid:271590,
    ytId:"QkkoHAzjnUs",
    tags:["Open World","Action","Multiplayer","Crime","Mature"],
    desc:"Three criminals plan heists while under pressure from a government agency. One of the best-selling games of all time featuring a massive living open world and endless online multiplayer content."},

  {id:7,title:"Hogwarts Legacy",genre:"Action RPG",dev:"Avalanche Software",price:49.99,
    badge:"new",originalPrice:null,rating:4.6,reviews:98000,year:"2023",
    platform:"PC / PS5 / Xbox",size:"76 GB",appid:990080,
    ytId:"1O6Qstncpnc",
    tags:["RPG","Fantasy","Magic","Open World","Harry Potter"],
    desc:"Experience Hogwarts in the 1800s. Your character holds the key to an ancient secret that threatens the wizarding world. Master spells, brew potions, and explore a stunning open-world Hogwarts castle."},

  {id:8,title:"Starfield",genre:"Space RPG",dev:"Bethesda",price:69.99,
    badge:"new",originalPrice:null,rating:4.2,reviews:65000,year:"2023",
    platform:"PC / Xbox Series X",size:"125 GB",appid:1716740,
    ytId:"84MQzzAIDMg",
    tags:["Space","RPG","Sci-Fi","Open World","Exploration"],
    desc:"The first new universe from Bethesda in 25 years. Create any character you want and explore with unparalleled freedom across 1000+ planets as you embark on an epic journey to answer humanity's greatest mystery."},

  {id:9,title:"Counter-Strike 2",genre:"FPS",dev:"Valve",price:0,
    badge:"free",originalPrice:null,rating:4.3,reviews:2100000,year:"2023",
    platform:"PC",size:"27 GB",appid:730,
    ytId:"oTbS9BHLk5E",
    tags:["Free","FPS","Competitive","Multiplayer","Tactical"],
    desc:"CS2 is the largest technical leap in Counter-Strike history, modernizing every aspect of the game. Responsive gameplay, upgraded graphics and the iconic Valve gunplay — free to play."},

  {id:10,title:"Baldur's Gate 3",genre:"RPG",dev:"Larian Studios",price:59.99,
    badge:"hot",originalPrice:null,rating:4.9,reviews:320000,year:"2023",
    platform:"PC / PS5",size:"150 GB",appid:1086940,
    ytId:"6GRvnC9bPCw",
    tags:["RPG","Turn-Based","D&D","Story Rich","Co-op"],
    desc:"Gather your party and return to the Forgotten Realms in a tale of fellowship and betrayal, sacrifice and survival, and the lure of absolute power. A full D&D 5e experience with unparalleled depth."},

  {id:11,title:"Alan Wake 2",genre:"Horror",dev:"Remedy Entertainment",price:49.99,
    badge:"new",originalPrice:null,rating:4.7,reviews:42000,year:"2023",
    platform:"PC / PS5 / Xbox",size:"90 GB",appid:1903790,
    ytId:"AmhNJiBXGgw",
    tags:["Horror","Action","Thriller","Story Rich","Single Player"],
    desc:"Alan Wake, a missing author, and Saga Anderson, an FBI agent, investigate a series of ritualistic murders in a dark and terrifying psychological horror adventure. Two interwoven realities collide."},

  {id:12,title:"Spider-Man Remastered",genre:"Action Adventure",dev:"Insomniac Games",price:49.99,
    badge:"top",originalPrice:null,rating:4.8,reviews:110000,year:"2022",
    platform:"PC / PS5",size:"75 GB",appid:1817070,
    ytId:"mFzfHQHa4e0",
    tags:["Action","Superhero","Open World","Marvel","Single Player"],
    desc:"Swing through Manhattan as the Amazing Spider-Man. Stop a new villain threatening to destroy New York City, fight iconic Marvel villains, and master spectacular web-slinging traversal."},

  {id:13,title:"Forza Horizon 5",genre:"Racing",dev:"Playground Games",price:59.99,
    badge:"",originalPrice:null,rating:4.8,reviews:145000,year:"2021",
    platform:"PC / Xbox",size:"103 GB",appid:1551360,
    ytId:"FYH9n37B7Yw",
    tags:["Racing","Open World","Multiplayer","Cars","Sandbox"],
    desc:"Your ultimate horizon adventure awaits! Explore the vibrant open world landscapes of Mexico with limitless, fun driving action in hundreds of the world's greatest cars."},

  {id:14,title:"Hades",genre:"Roguelike",dev:"Supergiant Games",price:24.99,
    badge:"",originalPrice:null,rating:4.9,reviews:280000,year:"2020",
    platform:"PC / PS4/5 / Xbox / Switch",size:"15 GB",appid:1145360,
    ytId:"91t0ha9x0AE",
    tags:["Roguelike","Action","Greek Mythology","Indie","Single Player"],
    desc:"Defy the god of the dead as you hack and slash out of the Underworld in this rogue-like dungeon crawler from the creators of Bastion and Transistor. Every run tells a new piece of the story."},

  {id:15,title:"Half-Life: Alyx",genre:"VR FPS",dev:"Valve",price:59.99,
    badge:"",originalPrice:null,rating:4.9,reviews:95000,year:"2020",
    platform:"PC VR",size:"67 GB",appid:546560,
    ytId:"O2W0N3uKXmo",
    tags:["VR","FPS","Sci-Fi","Story Rich","Single Player"],
    desc:"Alyx Vance and her father Eli fight for the survival of humanity against the Combine. Set between Half-Life and Half-Life 2, this is the definitive VR experience."},

  {id:16,title:"Death Stranding",genre:"Action",dev:"Kojima Productions",price:39.99,
    badge:"sale",originalPrice:59.99,rating:4.5,reviews:78000,year:"2019",
    platform:"PC / PS4 / PS5",size:"55 GB",appid:1190460,
    ytId:"tCI396HyhbQ",
    tags:["Action","Survival","Open World","Multiplayer","Story Rich"],
    desc:"From legendary game creator Hideo Kojima comes an unprecedented new game connecting isolated cities and a fragmented society. A beautiful and haunting journey through a post-apocalyptic America."},

  {id:17,title:"Resident Evil Village",genre:"Horror",dev:"Capcom",price:39.99,
    badge:"",originalPrice:null,rating:4.7,reviews:134000,year:"2021",
    platform:"PC / PS4/5 / Xbox",size:"35 GB",appid:1196590,
    ytId:"6_M-iBGsJYU",
    tags:["Horror","Survival","FPS","Action","Single Player"],
    desc:"Experience survival horror like never before. Years after the horrors of Resident Evil 7, Ethan Winters and his wife Mia have settled into a new normal — until Chris Redfield shatters it."},

  {id:18,title:"Sekiro: Shadows Die Twice",genre:"Action RPG",dev:"FromSoftware",price:49.99,
    badge:"",originalPrice:null,rating:4.8,reviews:195000,year:"2019",
    platform:"PC / PS4 / Xbox",size:"13 GB",appid:814380,
    ytId:"rXMX4YJ7Lks",
    tags:["Souls-like","Action RPG","Japan","Challenging","Single Player"],
    desc:"Carve your own clever path to vengeance in this action-adventure game. Explore late 1500s Sengoku Japan, a brutal period of constant life and death conflict. Fight to protect your lord."},

  {id:19,title:"Dark Souls III",genre:"Action RPG",dev:"FromSoftware",price:29.99,
    badge:"sale",originalPrice:39.99,rating:4.8,reviews:310000,year:"2016",
    platform:"PC / PS4 / Xbox",size:"15 GB",appid:374320,
    ytId:"pBqH5NDBHPQ",
    tags:["Souls-like","Action RPG","Fantasy","Challenging","Multiplayer"],
    desc:"As fires fade and the world falls to ash, journey into a breathtaking, interconnected world of dark dungeons and perilous combat. The final chapter of the Dark Souls trilogy."},

  {id:20,title:"Dota 2",genre:"MOBA",dev:"Valve",price:0,
    badge:"free",originalPrice:null,rating:4.5,reviews:1800000,year:"2013",
    platform:"PC / Mac / Linux",size:"35 GB",appid:570,
    ytId:"tFNMzjhUfC8",
    tags:["Free","MOBA","Multiplayer","Competitive","Strategy"],
    desc:"Every day millions of players worldwide enter the battle as one of over a hundred Dota heroes. No two games are ever the same. Dota 2 is the most-played game on Steam."},

  {id:21,title:"Apex Legends",genre:"Battle Royale",dev:"Respawn Entertainment",price:0,
    badge:"free",originalPrice:null,rating:4.4,reviews:980000,year:"2019",
    platform:"PC / PS4/5 / Xbox / Switch",size:"75 GB",appid:1172470,
    ytId:"2eLxBSI9hBQ",
    tags:["Free","Battle Royale","FPS","Multiplayer","Hero Shooter"],
    desc:"Apex Legends is a free-to-play Battle Royale hero shooter where legendary competitors battle for glory, fame, and fortune on the fringes of the Frontier."},

  {id:22,title:"Fortnite",genre:"Battle Royale",dev:"Epic Games",price:0,
    badge:"free",originalPrice:null,rating:4.2,reviews:1500000,year:"2017",
    platform:"PC / PS4/5 / Xbox / Switch / Mobile",size:"30 GB",appid:0,
    ytId:"PVQR75q8bes",
    tags:["Free","Battle Royale","Building","Multiplayer","Casual"],
    desc:"Drop into the ever-evolving world of Fortnite with friends and squad up. Battle royale, creative sandbox, co-op missions — there is something for everyone. Free to play, always evolving."},

  {id:23,title:"FIFA 24",genre:"Sports",dev:"EA Sports",price:59.99,
    badge:"",originalPrice:null,rating:3.9,reviews:45000,year:"2023",
    platform:"PC / PS4/5 / Xbox / Switch",size:"50 GB",appid:2195250,
    ytId:"q_vd7YJTBvs",
    tags:["Sports","Football","Multiplayer","Competitive","Simulation"],
    desc:"EA SPORTS FC™ 24 represents the future of football. Featuring a new era of authenticity with real-world player data via HyperMotionV technology — play the beautiful game."},

  {id:24,title:"Stardew Valley",genre:"Simulation",dev:"ConcernedApe",price:14.99,
    badge:"top",originalPrice:null,rating:4.9,reviews:750000,year:"2016",
    platform:"PC / PS4 / Xbox / Switch / Mobile",size:"500 MB",appid:413150,
    ytId:"ot7uXNQskhs",
    tags:["Simulation","Farming","Relaxing","Indie","Co-op"],
    desc:"You've inherited your grandfather's old farm plot in Stardew Valley. With a little effort, you can turn these overgrown fields into a living paradise. Build your dream farm and forge friendships."},

  {id:25,title:"Hollow Knight",genre:"Metroidvania",dev:"Team Cherry",price:14.99,
    badge:"",originalPrice:null,rating:4.9,reviews:430000,year:"2017",
    platform:"PC / PS4 / Xbox / Switch",size:"9 GB",appid:367520,
    ytId:"UAO2urG23S4",
    tags:["Metroidvania","Action","Indie","Challenging","Atmospheric"],
    desc:"Forge your own path in Hollow Knight! An action-adventure game set in a vast, ruined kingdom of insects and heroes. Explore twisting caverns and forge your own destiny."},

  {id:26,title:"Terraria",genre:"Sandbox",dev:"Re-Logic",price:9.99,
    badge:"top",originalPrice:null,rating:4.9,reviews:810000,year:"2011",
    platform:"PC / PS4 / Xbox / Switch / Mobile",size:"200 MB",appid:105600,
    ytId:"w7uOhFTrrq0",
    tags:["Sandbox","Survival","Crafting","Multiplayer","Indie"],
    desc:"Dig, fight, explore, build! Nothing is impossible in this action-packed adventure game. Four pack also available. Terraria is content-rich and endlessly replayable."},

  {id:27,title:"Monster Hunter: World",genre:"Action RPG",dev:"Capcom",price:29.99,
    badge:"sale",originalPrice:39.99,rating:4.8,reviews:380000,year:"2018",
    platform:"PC / PS4 / Xbox",size:"48 GB",appid:582010,
    ytId:"M-l4NJTGrMo",
    tags:["Action RPG","Co-op","Hunting","Fantasy","Multiplayer"],
    desc:"Hunt monsters, upgrade your gear, and repeat in one of the most satisfying action RPG loops ever created. Features seamless online co-op for up to 4 players."},

  {id:28,title:"Persona 5 Royal",genre:"JRPG",dev:"Atlus",price:59.99,
    badge:"new",originalPrice:null,rating:4.9,reviews:98000,year:"2022",
    platform:"PC / PS4/5 / Xbox / Switch",size:"24 GB",appid:1687950,
    ytId:"rqVpBBd2LHQ",
    tags:["JRPG","Turn-Based","Story Rich","Stylish","Single Player"],
    desc:"Don the mask of Joker and join the Phantom Thieves on an adventure where you explore dungeons, build social bonds, and change the hearts of corrupt adults in modern Tokyo."},

  {id:29,title:"Disco Elysium",genre:"RPG",dev:"ZA/UM",price:39.99,
    badge:"",originalPrice:null,rating:4.9,reviews:110000,year:"2019",
    platform:"PC / PS4/5 / Xbox",size:"20 GB",appid:632470,
    ytId:"A-OtCthS1tI",
    tags:["RPG","Detective","Story Rich","Indie","Unique"],
    desc:"You are a detective with a unique skill system. Interrogate unforgettable characters, acquire near-superhuman skills, and solve the murder mystery in a breathtaking open world."},

  {id:30,title:"Valheim",genre:"Survival",dev:"Iron Gate Studio",price:19.99,
    badge:"",originalPrice:null,rating:4.8,reviews:320000,year:"2021",
    platform:"PC",size:"4 GB",appid:892970,
    ytId:"RBr0-DSGNXI",
    tags:["Survival","Viking","Co-op","Open World","Crafting"],
    desc:"A brutal exploration and survival game for 1-10 players set in a procedurally generated purgatory inspired by Norse mythology. Craft, build, conquer and ascend to Valhalla."},

  {id:31,title:"The Forest",genre:"Survival Horror",dev:"Endnight Games",price:14.99,
    badge:"",originalPrice:null,rating:4.7,reviews:210000,year:"2018",
    platform:"PC / PS4",size:"5 GB",appid:242760,
    ytId:"1xZoJCKFBa8",
    tags:["Survival","Horror","Open World","Co-op","Crafting"],
    desc:"As the lone survivor of a passenger jet crash, you find yourself in a mysterious forest. Build, explore and survive in this terrifying first-person survival horror simulator."},

  {id:32,title:"Minecraft",genre:"Sandbox",dev:"Mojang Studios",price:29.99,
    badge:"top",originalPrice:null,rating:4.9,reviews:1200000,year:"2011",
    platform:"PC / PS4/5 / Xbox / Switch / Mobile",size:"4 GB",appid:0,
    ytId:"MmB9b5njVbA",
    tags:["Sandbox","Building","Survival","Multiplayer","Creative"],
    desc:"Create your own world and build whatever you can imagine. Explore a randomly generated world and survival against mobs. The world's best-selling video game of all time."},

  {id:33,title:"Escape from Tarkov",genre:"FPS",dev:"Battlestate Games",price:44.99,
    badge:"",originalPrice:null,rating:4.3,reviews:85000,year:"2017",
    platform:"PC",size:"50 GB",appid:0,
    ytId:"uCTCkz9J7bc",
    tags:["FPS","Survival","Hardcore","Multiplayer","Realistic"],
    desc:"A hardcore realistic first-person action RPG/Simulator set in the Russian city of Tarkov. Features advanced body health system, ballistics, and one of the most punishing yet rewarding gameplay loops."},

  {id:34,title:"Rocket League",genre:"Sports",dev:"Psyonix",price:0,
    badge:"free",originalPrice:null,rating:4.7,reviews:560000,year:"2015",
    platform:"PC / PS4/5 / Xbox / Switch",size:"14 GB",appid:252950,
    ytId:"AOVQDh2CSTI",
    tags:["Free","Sports","Cars","Competitive","Multiplayer"],
    desc:"A high-powered hybrid of arcade soccer and vehicular mayhem! Customize your rocket-powered car and smash the ball into your opponent's goal in one of the most unique competitive games ever made."},

  {id:35,title:"Overwatch 2",genre:"Hero Shooter",dev:"Blizzard",price:0,
    badge:"free",originalPrice:null,rating:3.8,reviews:240000,year:"2022",
    platform:"PC / PS4/5 / Xbox / Switch",size:"50 GB",appid:2357570,
    ytId:"GKXS_YA9s7E",
    tags:["Free","Hero Shooter","FPS","Multiplayer","Competitive"],
    desc:"Jump into Overwatch 2's ever-evolving universe with bold, colourful characters and team-based action in 5v5. Free to play with regular seasonal updates and a fresh roster of heroes."},

  {id:36,title:"Path of Exile 2",genre:"ARPG",dev:"Grinding Gear Games",price:0,
    badge:"free",originalPrice:null,rating:4.6,reviews:180000,year:"2024",
    platform:"PC / PS5 / Xbox",size:"65 GB",appid:2694490,
    ytId:"XNxJ0PiDabY",
    tags:["Free","ARPG","Hack and Slash","Dark Fantasy","Loot"],
    desc:"A brutal dark fantasy ARPG with six new character classes, an enormous campaign, and relentless enemy encounters. Experience the sequel to one of the greatest ARPGs ever created."},

  {id:37,title:"The Last of Us Part I",genre:"Action Adventure",dev:"Naughty Dog",price:59.99,
    badge:"new",originalPrice:null,rating:4.7,reviews:56000,year:"2023",
    platform:"PC / PS5",size:"79 GB",appid:1888930,
    ytId:"W6f8LCPNkGk",
    tags:["Action","Story Rich","Horror","Single Player","Post-Apocalyptic"],
    desc:"Experience the emotional storytelling and brutal survival gameplay of the original The Last of Us, fully rebuilt and enhanced for PC. Joel and Ellie's journey across post-pandemic America."},

  {id:38,title:"Palworld",genre:"Survival",dev:"Pocketpair",price:29.99,
    badge:"hot",originalPrice:null,rating:4.4,reviews:390000,year:"2024",
    platform:"PC / Xbox",size:"40 GB",appid:1623730,
    ytId:"_Wfp11kGc48",
    tags:["Survival","Open World","Co-op","Creature Collecting","Crafting"],
    desc:"A mysterious place where strange creatures called 'Pals' roam. Fight, farm, build and work alongside mysterious Pals — or put them to work in factories and fields. Multiplayer for up to 32 players."},

  {id:39,title:"Lies of P",genre:"Souls-like",dev:"Neowiz",price:49.99,
    badge:"new",originalPrice:null,rating:4.6,reviews:48000,year:"2023",
    platform:"PC / PS4/5 / Xbox",size:"30 GB",appid:1627720,
    ytId:"4kUr5Z3S5mY",
    tags:["Souls-like","Action RPG","Dark Fantasy","Single Player","Challenging"],
    desc:"Lies of P is a soulslike action RPG based on the familiar story of Pinocchio. Set in the dark Belle Époque world of Krat, a city overrun by mad puppets. Craft weapons, upgrade skills and face your destiny."},

  {id:40,title:"Armored Core VI",genre:"Action",dev:"FromSoftware",price:59.99,
    badge:"",originalPrice:null,rating:4.7,reviews:76000,year:"2023",
    platform:"PC / PS4/5 / Xbox",size:"50 GB",appid:1888160,
    ytId:"Baj3oJMdCYA",
    tags:["Mech","Action","Sci-Fi","Challenging","Single Player"],
    desc:"Return to the Armored Core universe with FromSoftware. Equip your AC with an arsenal of weapons, take on challenging combat missions, and unravel the mysteries of the planet Rubicon 3."},

  {id:41,title:"Street Fighter 6",genre:"Fighting",dev:"Capcom",price:59.99,
    badge:"",originalPrice:null,rating:4.7,reviews:55000,year:"2023",
    platform:"PC / PS4/5 / Xbox",size:"60 GB",appid:1739630,
    ytId:"L22lDu3QX2c",
    tags:["Fighting","Competitive","PvP","Arcade","Multiplayer"],
    desc:"Street Fighter 6 makes its grand entrance featuring World Tour, Battle Hub, Fighting Ground, and a new modern control type making it more accessible than ever for fighting game newcomers."},

  {id:42,title:"Diablo IV",genre:"ARPG",dev:"Blizzard",price:39.99,
    badge:"sale",originalPrice:69.99,rating:4.2,reviews:120000,year:"2023",
    platform:"PC / PS4/5 / Xbox",size:"90 GB",appid:2229850,
    ytId:"BRL1XX3dGHo",
    tags:["ARPG","Dark Fantasy","Co-op","Loot","Hack and Slash"],
    desc:"The forces of Hell have fallen upon Sanctuary. Diablo and his minions run rampant across the land. Now it's time to take back Sanctuary. Featuring a massive open world, deep character builds and seasonal content."},

  {id:43,title:"Minecraft Dungeons",genre:"Action RPG",dev:"Mojang",price:19.99,
    badge:"",originalPrice:null,rating:4.2,reviews:32000,year:"2020",
    platform:"PC / PS4 / Xbox / Switch",size:"12 GB",appid:1672970,
    ytId:"m2F9_MFiOew",
    tags:["Action RPG","Co-op","Hack and Slash","Casual","Family"],
    desc:"Fight your way through an exciting action-adventure game, inspired by classic dungeon crawlers. Up to four friends can play together. Battle new-and-nasty mobs across action-packed levels."},

  {id:44,title:"Phasmophobia",genre:"Horror",dev:"Kinetic Games",price:13.99,
    badge:"top",originalPrice:null,rating:4.7,reviews:340000,year:"2020",
    platform:"PC / PSVR2",size:"14 GB",appid:739630,
    ytId:"GcVhZkjHb40",
    tags:["Horror","Co-op","Multiplayer","Ghost","Indie"],
    desc:"Phasmophobia is a 4-player online co-op psychological horror. Paranormal activity is on the rise and it's up to you and your team to use all the ghost-hunting equipment at your disposal."},

  {id:45,title:"Among Us",genre:"Social Deduction",dev:"Innersloth",price:3.99,
    badge:"",originalPrice:null,rating:4.3,reviews:680000,year:"2018",
    platform:"PC / PS4/5 / Xbox / Switch / Mobile",size:"250 MB",appid:945360,
    ytId:"Gm2BBKFRGX8",
    tags:["Social Deduction","Multiplayer","Casual","Party","Indie"],
    desc:"Work together to prepare your spaceship for departure, but beware — as Impostors scheme to kill crewmates. Discuss, vote, and deduce who is the imposter before it's too late."},

  {id:46,title:"The Sims 4",genre:"Life Sim",dev:"Maxis",price:0,
    badge:"free",originalPrice:null,rating:4.0,reviews:95000,year:"2014",
    platform:"PC / PS4/5 / Xbox",size:"60 GB",appid:1222670,
    ytId:"wl-bJUxJPMo",
    tags:["Free","Simulation","Life Sim","Creative","Casual"],
    desc:"Create unique Sims with distinct appearances, personality traits and aspirations. Experience the fun in life and explore vibrant worlds where your Sims can follow their whims and discover new possibilities."},

  {id:47,title:"Subnautica",genre:"Survival",dev:"Unknown Worlds",price:29.99,
    badge:"",originalPrice:null,rating:4.8,reviews:185000,year:"2018",
    platform:"PC / PS4/5 / Xbox",size:"9 GB",appid:264710,
    ytId:"1-3s1G3kBpg",
    tags:["Survival","Underwater","Sci-Fi","Open World","Exploration"],
    desc:"Descend into the depths of an alien ocean. Survive underwater, build bases, harvest resources, and uncover the mystery of a planet entirely covered in water. Beautiful and terrifying."},

  {id:48,title:"No Man's Sky",genre:"Space Exploration",dev:"Hello Games",price:59.99,
    badge:"",originalPrice:null,rating:4.5,reviews:220000,year:"2016",
    platform:"PC / PS4/5 / Xbox",size:"15 GB",appid:275850,
    ytId:"nLtmEjqzg7M",
    tags:["Space","Exploration","Survival","Multiplayer","Sci-Fi"],
    desc:"Explore a universe of 18 quintillion planets. No Man's Sky began as a survival exploration game and has grown into one of gaming's greatest comeback stories with endless free updates."},

  {id:49,title:"Ghostwire: Tokyo",genre:"Action",dev:"Tango Gameworks",price:29.99,
    badge:"sale",originalPrice:49.99,rating:4.4,reviews:34000,year:"2022",
    platform:"PC / PS5",size:"20 GB",appid:1475810,
    ytId:"2iGBqLBGwFE",
    tags:["Action","Supernatural","Open World","Horror","Japanese"],
    desc:"Tokyo is overrun with deadly supernatural forces. Use your powerful spectral abilities to uncover the truth behind a deadly conspiracy and save the souls of 99% of Tokyo's population."},

  {id:50,title:"Control",genre:"Action",dev:"Remedy Entertainment",price:29.99,
    badge:"",originalPrice:null,rating:4.6,reviews:78000,year:"2019",
    platform:"PC / PS4/5 / Xbox",size:"30 GB",appid:870780,
    ytId:"PT5yMfC9LQM",
    tags:["Action","Supernatural","Story Rich","Single Player","Atmospheric"],
    desc:"After a secretive agency in New York is invaded by an otherworldly threat, you become the new Director struggling to regain control. Remedy's masterpiece of Brutalist architecture and paranormal mystery."},

  {id:51,title:"Cyberpunk 2077: Phantom Liberty",genre:"RPG DLC",dev:"CD Projekt Red",price:29.99,
    badge:"new",originalPrice:null,rating:4.9,reviews:95000,year:"2023",
    platform:"PC / PS5 / Xbox Series X",size:"20 GB",appid:2138330,
    ytId:"3HJ2V40mSgc",
    tags:["RPG","Expansion","Cyberpunk","Action","Story Rich"],
    desc:"The only spy-thriller expansion to Cyberpunk 2077. An all-new story in Dogtown — an independent district ruled by a warlord. Discover a world of violence and political intrigue."},

  {id:52,title:"Sea of Thieves",genre:"Adventure",dev:"Rare",price:39.99,
    badge:"",originalPrice:null,rating:4.4,reviews:195000,year:"2018",
    platform:"PC / Xbox",size:"50 GB",appid:1172620,
    ytId:"FifZ7u0bO3E",
    tags:["Pirate","Multiplayer","Co-op","Open World","Adventure"],
    desc:"A shared-world adventure game set in a beautiful pirate world. Sail the seas with friends, discover buried treasure, take down skeleton forts, and battle rival pirates in epic ship combat."},

  {id:53,title:"Tekken 8",genre:"Fighting",dev:"Bandai Namco",price:59.99,
    badge:"new",originalPrice:null,rating:4.6,reviews:42000,year:"2024",
    platform:"PC / PS5 / Xbox Series X",size:"70 GB",appid:1778820,
    ytId:"J_W4_O5RMTQ",
    tags:["Fighting","PvP","Competitive","Arcade","Action"],
    desc:"The King of Iron Fist Tournament continues. Experience the evolution of the Mishima bloodline saga with jaw-dropping graphics, intense combat mechanics, and a rich roster of iconic fighters."},

  {id:54,title:"Helldivers 2",genre:"Co-op Shooter",dev:"Arrowhead Games",price:39.99,
    badge:"hot",originalPrice:null,rating:4.7,reviews:420000,year:"2024",
    platform:"PC / PS5",size:"100 GB",appid:553850,
    ytId:"hFbsXGjrJiw",
    tags:["Co-op","Shooter","Sci-Fi","Multiplayer","Action"],
    desc:"Join the elite forces of the Helldivers and fight for the future of Super Earth in this intense co-operative shooter for up to four players. Liberate planets, complete missions, and die gloriously."}
];

// ══════════════════════════════════════════════════════════════════
// IMAGE HELPERS
// Steam CDN: cdn.cloudflare.steamstatic.com/steam/apps/{id}/header.jpg
// Fallback to IGDB or gradient placeholder
// ══════════════════════════════════════════════════════════════════
function getGameImg(g){
  if(g.appid && g.appid>0){
    return \`https://cdn.cloudflare.steamstatic.com/steam/apps/\${g.appid}/header.jpg\`;
  }
  // Games not on Steam (Fortnite, Minecraft, Tarkov) — use placeholder gradient with game title
  return null;
}
function getScreenshots(g){
  if(g.appid && g.appid>0){
    // Steam provides multiple screenshots via different endpoints
    return [
      \`https://cdn.cloudflare.steamstatic.com/steam/apps/\${g.appid}/header.jpg\`,
      \`https://cdn.cloudflare.steamstatic.com/steam/apps/\${g.appid}/capsule_616x353.jpg\`,
      \`https://cdn.cloudflare.steamstatic.com/steam/apps/\${g.appid}/ss_0.600x338.jpg\`,
    ];
  }
  return [null,null,null];
}

// Gradient map for non-Steam games
const GRADS={
  22:"linear-gradient(135deg,#1a0a2e,#4a0e82,#00b4d8)", // Fortnite
  32:"linear-gradient(135deg,#1a3a0a,#2d6b0a,#5ca400)", // Minecraft
  33:"linear-gradient(135deg,#0a0e14,#1a2030,#2a3a50)", // Tarkov
};

function getPlaceholderBg(g){
  return GRADS[g.id]||\`linear-gradient(135deg,#0d1220,#1a2540,#0d1a30)\`;
}

// ══════════════════════════════════════════════════════════════════
// STATE
// ══════════════════════════════════════════════════════════════════
let currentUser=null, selGame=null, heroTimer=null, slideIdx=0, activeGenre='All';

// ══════════════════════════════════════════════════════════════════
// AUTH
// ══════════════════════════════════════════════════════════════════
function switchTab(t){
  document.querySelectorAll('.atab').forEach((el,i)=>el.classList.toggle('active',(i===0)===(t==='login')));
  document.getElementById('loginForm').style.display=t==='login'?'block':'none';
  document.getElementById('regForm').style.display=t==='register'?'block':'none';
  clearMsgs();
}
function clearMsgs(){['loginMsg','regMsg'].forEach(id=>{const e=document.getElementById(id);e.className='amsg';e.textContent='';})}
function showMsg(id,m,t){const e=document.getElementById(id);e.className='amsg '+t;e.textContent=m;}

function handleRegister(){
  const u=v('regUser'),em=v('regEmail'),p=v('regPass'),p2=v('regPass2');
  if(!u||!em||!p||!p2)return showMsg('regMsg','All fields required.','err');
  if(u.length<3)return showMsg('regMsg','Username must be 3+ characters.','err');
  if(p.length<6)return showMsg('regMsg','Password must be 6+ characters.','err');
  if(p!==p2)return showMsg('regMsg','Passwords do not match.','err');
  if(!/^[^@]+@[^@]+\.[^@]+$/.test(em))return showMsg('regMsg','Invalid email address.','err');
  const users=DB.get('users')||{};
  if(users[u.toLowerCase()])return showMsg('regMsg','Username already taken.','err');
  users[u.toLowerCase()]={username:u,email:em,password:btoa(p),wallet:500,spent:0,library:[],joined:new Date().toISOString()};
  DB.set('users',users);
  showMsg('regMsg','✓ Account created! Signing you in...','ok');
  setTimeout(()=>doLogin(u,users[u.toLowerCase()]),1100);
}
function handleLogin(){
  const u=v('loginUser'),p=v('loginPass');
  if(!u||!p)return showMsg('loginMsg','Please enter username and password.','err');
  const users=DB.get('users')||{};
  const user=users[u.toLowerCase()];
  if(!user)return showMsg('loginMsg','No account with that username.','err');
  if(user.password!==btoa(p))return showMsg('loginMsg','Incorrect password.','err');
  doLogin(u,user);
}
function doLogin(username,userData){
  DB.set('session',username.toLowerCase());
  currentUser={...userData,key:username.toLowerCase()};
  initApp();
}
function handleLogout(){
  DB.del('session');currentUser=null;clearInterval(heroTimer);
  document.getElementById('mainApp').className='app';
  document.getElementById('authScreen').className='auth-screen active';
  clearMsgs();
  document.getElementById('loginUser').value='';
  document.getElementById('loginPass').value='';
}
function v(id){return document.getElementById(id).value.trim();}
function getUser(){return(DB.get('users')||{})[currentUser.key];}
function saveUser(d){const u=DB.get('users')||{};u[currentUser.key]=d;DB.set('users',u);currentUser={...d,key:d.username.toLowerCase()};}

// ══════════════════════════════════════════════════════════════════
// APP INIT
// ══════════════════════════════════════════════════════════════════
function initApp(){
  const d=getUser();currentUser={...d,key:d.username.toLowerCase()};
  document.getElementById('authScreen').className='auth-screen';
  document.getElementById('mainApp').className='app active';
  document.getElementById('navUname').textContent=d.username;
  document.getElementById('navAvatar').textContent=d.username[0].toUpperCase();
  updateWallet();buildFilters();renderHero();renderStore();showPage('store');
}
function updateWallet(){
  const d=getUser();
  document.getElementById('walletBadge').innerHTML='💰 $'+d.wallet.toFixed(2);
  document.getElementById('stWallet').textContent='$'+d.wallet.toFixed(2);
  document.getElementById('stSpent').textContent='$'+d.spent.toFixed(2);
  document.getElementById('stGames').textContent=d.library.length;
}

// ══════════════════════════════════════════════════════════════════
// HERO CAROUSEL
// ══════════════════════════════════════════════════════════════════
const HERO_IDS=[10,2,54,38,1]; // BG3, Elden Ring, Helldivers2, Palworld, Cyberpunk
function renderHero(){
  const sec=document.getElementById('heroSection');
  sec.querySelectorAll('.hero-slide').forEach(el=>el.remove());
  document.getElementById('heroDots').innerHTML='';
  const heroGames=HERO_IDS.map(id=>GAMES.find(g=>g.id===id)).filter(Boolean);
  heroGames.forEach((g,i)=>{
    const sl=document.createElement('div');
    sl.className='hero-slide'+(i===0?' active':'');
    const img=getGameImg(g);
    const bgStyle=img?\`background-image:url('\${img}');background-size:cover;background-position:center\`:\`background:\${getPlaceholderBg(g)}\`;
    sl.innerHTML=\`
      <div class="hbg" style="\${bgStyle}"></div>
      <div class="hovl"></div>
      <div class="hcontent">
        <div class="htag">\${g.badge?g.badge.toUpperCase():'FEATURED'}</div>
        <div class="htitle">\${g.title}</div>
        <div class="hsub">\${g.genre} · \${g.dev}</div>
        <div class="hactions">
          <button class="btn-hprimary" onclick="openModal(\${g.id})">VIEW GAME</button>
          <button class="btn-houtline" onclick="openModal(\${g.id});setTimeout(()=>switchMedia('vid'),350)">▶ WATCH TRAILER</button>
          <div class="hprice">\${g.price===0?'FREE':'$'+g.price.toFixed(2)}</div>
        </div>
      </div>\`;
    sec.insertBefore(sl,document.querySelector('.hnav'));
    const dot=document.createElement('div');
    dot.className='hdot'+(i===0?' active':'');
    dot.onclick=()=>goSlide(i);
    document.getElementById('heroDots').appendChild(dot);
  });
  clearInterval(heroTimer);slideIdx=0;
  heroTimer=setInterval(()=>goSlide((slideIdx+1)%heroGames.length),5500);
}
function goSlide(idx){
  document.querySelectorAll('.hero-slide').forEach((s,i)=>s.classList.toggle('active',i===idx));
  document.querySelectorAll('.hdot').forEach((d,i)=>d.classList.toggle('active',i===idx));
  slideIdx=idx;
}
function nextSlide(){goSlide((slideIdx+1)%HERO_IDS.length);}
function prevSlide(){goSlide((slideIdx+HERO_IDS.length-1)%HERO_IDS.length);}

// ══════════════════════════════════════════════════════════════════
// GENRE FILTERS
// ══════════════════════════════════════════════════════════════════
function buildFilters(){
  const genres=['All',...new Set(GAMES.map(g=>g.genre))].slice(0,14);
  const bar=document.getElementById('filterBar');
  bar.innerHTML=genres.map(g=>\`<button class="fbtn\${g===activeGenre?' active':''}" onclick="setGenre('\${g}')">\${g}</button>\`).join('');
}
function setGenre(g){
  activeGenre=g;buildFilters();renderAllGames();
}

// ══════════════════════════════════════════════════════════════════
// STORE
// ══════════════════════════════════════════════════════════════════
function isOwned(id){return(getUser().library||[]).includes(id);}

function gcardHTML(g){
  const owned=isOwned(g.id);
  const img=getGameImg(g);
  const imgEl=img
    ?\`<img src="\${img}" alt="\${g.title}" loading="lazy" onerror="this.parentNode.style.background='\${getPlaceholderBg(g)}';this.style.display='none'">\`
    :\`\`;
  const thumbStyle=img?'':\`background:\${getPlaceholderBg(g)};display:flex;align-items:center;justify-content:center;\`;
  const priceHtml=g.originalPrice
    ?\`<span class="gprice-old">$\${g.originalPrice.toFixed(2)}</span><span class="gprice">$\${g.price.toFixed(2)}</span>\`
    :\`<span class="gprice\${g.price===0?' free':''}">\${g.price===0?'FREE':'$'+g.price.toFixed(2)}</span>\`;
  const discountPct=g.originalPrice?Math.round((1-g.price/g.originalPrice)*100):0;
  return \`
    <div class="gcard" onclick="openModal(\${g.id})">
      <div class="gthumb" style="\${thumbStyle}">
        \${imgEl}\${!img?\`<span style="font-size:2.2rem;opacity:0.3">🎮</span>\`:`''`}
        \${g.badge?\`<div class="gbadge b-\${g.badge}">\${g.badge.toUpperCase()}</div>\`:`''`}
        \${discountPct?\`<div class="gdiscount">-\${discountPct}%</div>\`:`''`}
        <div class="goverlay">🎮</div>
      </div>
      <div class="ginfo">
        <div class="gtitle">\${g.title}</div>
        <div class="ggenre">\${g.genre}</div>
        <div class="grating">\${'★'.repeat(Math.floor(g.rating))}\${'☆'.repeat(5-Math.floor(g.rating))} \${g.rating} (\${(g.reviews/1000).toFixed(0)}k)</div>
        <div class="gfoot">
          <div>\${priceHtml}</div>
          <button class="gbtn\${owned?' owned':''}" onclick="event.stopPropagation();\${!owned?\`openModal(\${g.id})\`:''}">
            \${owned?'✓ OWNED':'BUY'}
          </button>
        </div>
      </div>
    </div>\`;
}

function renderStore(){
  document.getElementById('featGrid').innerHTML=
    GAMES.filter(g=>['hot','top'].includes(g.badge)).slice(0,8).map(gcardHTML).join('');
  renderAllGames();
}
function renderAllGames(){
  const q=document.getElementById('searchInput').value.toLowerCase();
  let games=GAMES;
  if(activeGenre!=='All') games=games.filter(g=>g.genre===activeGenre);
  if(q) games=games.filter(g=>g.title.toLowerCase().includes(q)||g.genre.toLowerCase().includes(q)||g.tags.some(t=>t.toLowerCase().includes(q))||g.dev.toLowerCase().includes(q));
  document.getElementById('gcountLabel').textContent=games.length+' games';
  document.getElementById('allGrid').innerHTML=games.map(gcardHTML).join('');
}
function filterGames(){renderAllGames();}

// ══════════════════════════════════════════════════════════════════
// MODAL
// ══════════════════════════════════════════════════════════════════
let currentSS=0;
function switchMedia(type){
  document.getElementById('tabSS').classList.toggle('active',type==='ss');
  document.getElementById('tabVid').classList.toggle('active',type==='vid');
  document.getElementById('mviewSS').classList.toggle('active',type==='ss');
  document.getElementById('mviewVid').classList.toggle('active',type==='vid');
  if(type==='vid'&&selGame){
    // YouTube embed — nocookie domain, autoplay, proper params
    document.getElementById('vidWrap').innerHTML=
      \`<iframe src="https://www.youtube-nocookie.com/embed/\${selGame.ytId}?autoplay=1&rel=0&modestbranding=1&color=white&controls=1"
       allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
       allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="\${selGame.title} Trailer"></iframe>\`;
  } else {
    document.getElementById('vidWrap').innerHTML='';
  }
}

function setScreenshot(idx){
  if(!selGame)return;
  currentSS=idx;
  const screens=getScreenshots(selGame);
  const img=screens[idx];
  if(img){document.getElementById('ssMain').src=img;}
  document.querySelectorAll('.ssth').forEach((t,i)=>t.classList.toggle('active',i===idx));
}

function openModal(gameId){
  selGame=GAMES.find(g=>g.id===gameId);
  if(!selGame)return;
  // Reset to screenshots view
  document.getElementById('tabSS').classList.add('active');
  document.getElementById('tabVid').classList.remove('active');
  document.getElementById('mviewSS').classList.add('active');
  document.getElementById('mviewVid').classList.remove('active');
  document.getElementById('vidWrap').innerHTML='';
  currentSS=0;

  // Screenshots
  const screens=getScreenshots(selGame);
  const mainImg=getGameImg(selGame)||'';
  const ssMainEl=document.getElementById('ssMain');
  ssMainEl.src=mainImg||'';
  ssMainEl.style.display=mainImg?'block':'none';
  document.getElementById('ssMain').parentElement.style.background=mainImg?'':\`\${getPlaceholderBg(selGame)}\`;

  document.getElementById('ssStrip').innerHTML=screens.map((img,i)=>\`
    <div class="ssth\${i===0?' active':''}" onclick="setScreenshot(\${i})">
      \${img?\`<img src="\${img}" alt="SS\${i}" loading="lazy" onerror="this.parentNode.style.background='\${getPlaceholderBg(selGame)}';this.style.display='none'">\`:\`<div style="width:100%;height:100%;background:\${getPlaceholderBg(selGame)}"></div>\`}
    </div>\`).join('');

  // Info
  document.getElementById('mTitle').textContent=selGame.title;
  document.getElementById('mDev').textContent='Developer: '+selGame.dev;
  document.getElementById('mRatingNum').textContent=selGame.rating;
  document.getElementById('mStars').textContent='★'.repeat(Math.floor(selGame.rating))+'☆'.repeat(5-Math.floor(selGame.rating));
  document.getElementById('mReviews').textContent=selGame.reviews.toLocaleString()+' reviews';
  document.getElementById('mTags').innerHTML=selGame.tags.map(t=>\`<span class="mtag">\${t}</span>\`).join('');
  document.getElementById('mDesc').textContent=selGame.desc;
  document.getElementById('mSpecs').innerHTML=\`
    <div class="mspec"><div class="mspec-lbl">Released</div><div class="mspec-val">\${selGame.year}</div></div>
    <div class="mspec"><div class="mspec-lbl">Developer</div><div class="mspec-val">\${selGame.dev}</div></div>
    <div class="mspec"><div class="mspec-lbl">Platform</div><div class="mspec-val">\${selGame.platform}</div></div>
    <div class="mspec"><div class="mspec-lbl">Storage</div><div class="mspec-val">\${selGame.size}</div></div>\`;

  const owned=isOwned(selGame.id);
  const oldP=document.getElementById('mOldPrice');
  if(selGame.originalPrice){oldP.textContent='$'+selGame.originalPrice.toFixed(2);oldP.style.display='';}
  else{oldP.textContent='';oldP.style.display='none';}
  document.getElementById('mPrice').textContent=selGame.price===0?'FREE':'$'+selGame.price.toFixed(2);
  const btn=document.getElementById('mBuyBtn');
  if(owned){btn.textContent='✓ IN YOUR LIBRARY';btn.className='mbuy-btn owned';
    document.getElementById('mPriceNote').textContent='Already in your library';}
  else{btn.textContent=selGame.price===0?'ADD TO LIBRARY':'BUY NOW';btn.className='mbuy-btn';
    document.getElementById('mPriceNote').textContent='One-time purchase · Keep forever';}

  document.getElementById('gameModal').classList.add('active');
  document.body.style.overflow='hidden';
}

function closeModal(){
  document.getElementById('gameModal').classList.remove('active');
  document.getElementById('vidWrap').innerHTML=''; // stop video
  document.body.style.overflow='';
  selGame=null;
}

function handleBuy(){
  if(!selGame)return;
  const d=getUser();
  if(d.library.includes(selGame.id))return;
  if(selGame.price>0&&d.wallet<selGame.price){
    showToast('Insufficient wallet balance! Top up to buy this game.','❌','err');return;
  }
  d.library.push(selGame.id);
  d.wallet-=selGame.price;
  d.spent+=selGame.price;
  saveUser(d);updateWallet();renderStore();renderLibrary();
  const t=selGame.title;closeModal();
  showToast(t+' added to library!','✅','ok');
}

// ══════════════════════════════════════════════════════════════════
// LIBRARY
// ══════════════════════════════════════════════════════════════════
function renderLibrary(){
  const d=getUser();
  const grid=document.getElementById('libGrid');
  document.getElementById('libCount').textContent=d.library.length+' game'+(d.library.length!==1?'s':'')+' owned';
  if(!d.library.length){
    grid.innerHTML=\`<div class="empty-lib"><div class="eicon">🎮</div><h3>Your library is empty</h3><p>Head to the store and pick up some games!</p></div>\`;
    return;
  }
  grid.innerHTML=GAMES.filter(g=>d.library.includes(g.id)).map(g=>{
    const img=getGameImg(g);
    return \`
      <div class="lcard" onclick="openModal(\${g.id})">
        <div class="lthumb" style="background:\${getPlaceholderBg(g)}">
          \${img?\`<img src="\${img}" alt="\${g.title}" onerror="this.style.display='none'">\`:`''`}
        </div>
        <div class="linfo">
          <div>
            <div class="ltitle">\${g.title}</div>
            <div class="lgenre">\${g.genre} · \${g.dev}</div>
            <div class="lrating">\${'★'.repeat(Math.floor(g.rating))} \${g.rating}/5 · \${(g.reviews/1000).toFixed(0)}k reviews</div>
          </div>
          <button class="btn-play" onclick="event.stopPropagation();showToast('Launching \${g.title}...','🚀','ok')">▶ PLAY NOW</button>
        </div>
      </div>\`;
  }).join('');
}

// ══════════════════════════════════════════════════════════════════
// PROFILE
// ══════════════════════════════════════════════════════════════════
function renderProfile(){
  const d=getUser();
  document.getElementById('profAvatar').textContent=d.username[0].toUpperCase();
  document.getElementById('profUname').textContent=d.username;
  document.getElementById('profEmail').textContent=d.email;
  updateWallet();
}

// ══════════════════════════════════════════════════════════════════
// PAGES
// ══════════════════════════════════════════════════════════════════
function showPage(page){
  ['store','library','profile'].forEach(p=>{
    document.getElementById(p+'Page').classList.toggle('active',p===page);
    const n=document.getElementById('nav'+p[0].toUpperCase()+p.slice(1));
    if(n)n.classList.toggle('active',p===page);
  });
  if(page==='library')renderLibrary();
  if(page==='profile')renderProfile();
}

// ══════════════════════════════════════════════════════════════════
// TOAST
// ══════════════════════════════════════════════════════════════════
let tTimer;
function showToast(msg,icon,type){
  clearTimeout(tTimer);
  const t=document.getElementById('toast');
  document.getElementById('toastMsg').textContent=msg;
  document.getElementById('toastIcon').textContent=icon;
  t.className='toast '+type;
  setTimeout(()=>t.classList.add('show'),10);
  tTimer=setTimeout(()=>t.classList.remove('show'),3500);
}

// ══════════════════════════════════════════════════════════════════
// KEYBOARD & SESSION
// ══════════════════════════════════════════════════════════════════
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
(function(){
  const s=DB.get('session');
  if(s){const u=(DB.get('users')||{})[s];if(u){doLogin(u.username,u);return;}}
  document.getElementById('authScreen').classList.add('active');
})();
