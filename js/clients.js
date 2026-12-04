/* ============================================================
   CLIENT LIST: shared by every page. Add a client by adding one object.
   id       unique short id (letters, digits, dots)
   title    big title shown on Home and the client page
   name     full client name
   group    "vanilla" now; later clients can use e.g. "pvp" or "modded"
   edition  which list it shows in, picked from the dropdown next to the search bar on the
            Versions page: "java" (the default when left out), "bedrock" or "modded"
   image    card picture (portrait, about 3:4). Swap the file in images/ or point this at your own .png/.jpg/.svg
   pop      popularity rank for the "Popular" sort (1 = most popular)
   tag      optional badge on the Versions page
   desc     one or two sentences
   scene    background art colours: sky, sky2, grass, dirt, stone, leaf, sun, plus a seed number
   builds   one entry per build: label ("WASM", "JS", or "" if only one), play URL, offline zip URL or "",
            local: path to the game's HTML inside this site (e.g. "clients/1.8.8-wasm/index.html").
            When local is set, Play opens play.html and runs the game inside the launcher.
            When it is "", Play goes to the play URL on eaglercraft.com.
   ============================================================ */
window.GROUPS = [
  {id:"vanilla", title:"Vanilla clients", blurb:"Every vanilla client from eaglercraft.com."}
];
window.VERSIONS = [
  {id:"26.3", image:"images/26-3.png", pop:3, title:"26.3", name:"Eaglercraft 26.3", group:"vanilla", tag:"Newest",
   desc:"The latest update on eaglercraft.com, with the newest blocks, mobs and features, right in your browser.",
   scene:{sky:"#e8743b",sky2:"#5a1e1e",grass:"#7a9a3a",dirt:"#7a3d24",stone:"#6e5a58",leaf:"#4a6b22",sun:"#ffcf6b",seed:9},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=26.3",local:"clients/26.3/index.html",dl:""}]},
  {id:"26.2", image:"images/26-2.png", pop:2, title:"26.2", name:"Eaglercraft 26.2", group:"vanilla",
   desc:"The previous big update on eaglercraft.com, with the latest blocks, mobs and features, right in your browser.",
   scene:{sky:"#f08a5d",sky2:"#5b3a8c",grass:"#6dbb45",dirt:"#86573a",stone:"#7a7684",leaf:"#3d8a2e",sun:"#ffd98a",seed:7},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=26.2",local:"clients/26.2/index.html",dl:"https://cdn.eaglercraft.net/objects/dl/26.2/eaglercraft-26.2-fe8f1237-d6714264.zip"}]},
  {id:"1.12.2", image:"images/1-12-2.png", pop:4, title:"1.12.2", name:"Eaglercraft 1.12.2", group:"vanilla",
   desc:"The World of Color update. Concrete, glazed terracotta, parrots and the recipe book.",
   scene:{sky:"#7cc4f0",sky2:"#3f6fb5",grass:"#5fb33c",dirt:"#8a5a34",stone:"#8a8f98",leaf:"#2f7d2a",sun:"#fff6c8",seed:12},
   builds:[{label:"WASM",play:"https://eaglercraft.com/play?version=1.12.2-wasm",local:"clients/1.12.2-wasm/index.html",dl:"https://cdn.eaglercraft.net/objects/dl/1.12.2/eaglercraft1-12-wasm-62da5f39.zip"},
           {label:"JS",play:"https://eaglercraft.com/play?version=1.12.2",local:"clients/1.12.2-js/index.html",dl:"https://cdn.eaglercraft.net/objects/dl/1.12.2/eaglercraft1-12-62da5f39.zip"}]},
  {id:"1.8.8", image:"images/1-8-8.png", pop:1, title:"1.8.8", name:"EaglercraftX 1.8.8", group:"vanilla", tag:"Popular",
   desc:"The favourite for servers and PvP. Classic combat, singleplayer worlds and playing with friends.",
   scene:{sky:"#9ad3f5",sky2:"#4a86c8",grass:"#5aa83a",dirt:"#8a5a34",stone:"#8a8f98",leaf:"#33802a",sun:"#ffffff",seed:3},
   builds:[{label:"WASM",play:"https://eaglercraft.com/play?version=1.8.8-wasm",local:"clients/1.8.8-wasm/index.html",dl:"https://cdn.eaglercraft.net/objects/dl/1.8.8/eaglercraft1-8-wasm-62da5f39.zip"},
           {label:"JS",play:"https://eaglercraft.com/play?version=1.8.8",local:"clients/1.8.8-js/index.html",dl:"https://cdn.eaglercraft.net/objects/dl/1.8.8/eaglercraft1-8-62da5f39.zip"}]},
  {id:"1.5.2", image:"images/1-5-2.png", pop:5, title:"1.5.2", name:"Eaglercraft 1.5.2", group:"vanilla",
   desc:"The original Eaglercraft, the version that started it all. Simple, light and runs on almost anything.",
   scene:{sky:"#3b4a7a",sky2:"#141a33",grass:"#4f8f34",dirt:"#6e4a2e",stone:"#6c6f78",leaf:"#2a6324",sun:"#e8ecff",seed:21},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=1.5.2",local:"clients/1.5.2/index.html",dl:"https://cdn.eaglercraft.net/objects/dl/1.5.2/Eaglercraft_1.5.2-sp2.01_Offline.zip"}]},
  {id:"b1.7.3", image:"images/b1-7-3.png", pop:6, title:"BETA 1.7.3", name:"Eaglercraft Beta 1.7.3", group:"vanilla",
   desc:"Old-school Minecraft as it was in 2011. No hunger, no End, just you and the world.",
   scene:{sky:"#8ec8ff",sky2:"#6aa0e8",grass:"#79c04a",dirt:"#94603a",stone:"#8d8d8d",leaf:"#4c9a2c",sun:"#ffffff",seed:42},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=b1.7.3",local:"clients/b1.7.3/index.html",dl:""}]},
  {id:"b1.3", image:"images/b1-3.png", pop:7, title:"BETA 1.3", name:"Eaglercraft Beta 1.3", group:"vanilla",
   desc:"Even older Beta Minecraft, with beds, repeaters and the classic early-2011 feel.",
   scene:{sky:"#9ccfff",sky2:"#5f9de6",grass:"#7cc24c",dirt:"#94603a",stone:"#8d8d8d",leaf:"#4f9d2e",sun:"#ffffff",seed:33},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=b1.3",local:"clients/b1.3/index.html",dl:""}]},
  {id:"a1.2.6", image:"images/a1-2-6.png", pop:8, title:"ALPHA 1.2.6", name:"Eaglercraft Alpha 1.2.6", group:"vanilla",
   desc:"Minecraft from the Alpha days of 2010. The Nether had just arrived, and the world still felt brand new.",
   scene:{sky:"#7ea6e0",sky2:"#2f3a6e",grass:"#6aa83e",dirt:"#8a5a34",stone:"#7d7d85",leaf:"#3f7f28",sun:"#c8b8ff",seed:51},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=a1.2.6",local:"",dl:""}]},
  {id:"indev", image:"images/indev.png", pop:9, title:"INDEV", name:"Eaglercraft Indev", group:"vanilla",
   desc:"One of the earliest builds of Minecraft, from the very beginning. Small worlds and pure early-days building.",
   scene:{sky:"#a9c8ff",sky2:"#6a8fd8",grass:"#5fae3a",dirt:"#7d5233",stone:"#808080",leaf:"#3a8a26",sun:"#ffffff",seed:60},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=indev",local:"clients/indev/index.html",dl:""}]},
  {id:"bedrock", image:"images/bedrock.png", pop:10, title:"BEDROCK", name:"Eaglercraft Bedrock", group:"vanilla", edition:"bedrock",
   desc:"The Bedrock-style version on eaglercraft.com, playable right in your browser.",
   scene:{sky:"#b48cf0",sky2:"#4a3a9c",grass:"#4fae6a",dirt:"#9a5a3a",stone:"#7d7d85",leaf:"#2f8a4a",sun:"#ffe08a",seed:70},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=bedrock",local:"",dl:""}]}
];
