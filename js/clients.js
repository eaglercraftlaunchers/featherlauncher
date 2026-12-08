/* ============================================================
   CLIENT LIST: shared by every page. Add a client by adding one object.
   id       unique short id (letters, digits, dots)
   title    big title shown on Home and the client page
   name     full client name
   group    "vanilla" now; later clients can use e.g. "pvp" or "modded"
   edition  which list it shows in, picked from the dropdown next to the search bar on the
            Versions page: "java" (the default when left out), "bedrock", "modded", "hylex" or "official" (see EDITIONS below)
   banner   optional wide picture for the side panel on the Versions page (16:9); without one, image is cropped to fit
   image    card picture (portrait, about 3:4). Swap the file in images/ or point this at your own .png/.jpg/.svg
   pop      popularity rank for the "Popular" sort (1 = most popular)
   tag      optional badge on the Versions page
   desc     one or two sentences
   credit   optional maker shown under desc ("By Hylex Clients"), site optional link to where it comes from
   scene    background art colours: sky, sky2, grass, dirt, stone, leaf, sun, plus a seed number
   Leave play "" for a client whose game files aren't added yet: its Play button shows "Coming soon".
   builds   one entry per build: label ("WASM", "JS", or "" if only one), play URL, offline zip URL or "",
            ver: optional game version ("1.8.8", "1.12.2"). A client with builds for more than one ver gets a
            version dropdown on its card.
            local: path to the game's HTML inside this site (e.g. "clients/1.8.8-wasm/index.html").
            When local is set, Play opens play.html and runs the game inside the launcher.
            When it is "", Play goes to the play URL on eaglercraft.com.
   ============================================================ */
window.GROUPS = [
  {id:"vanilla", title:"Vanilla clients", blurb:"Every vanilla client from eaglercraft.com."},
  {id:"modded", title:"Modded clients", blurb:"PvP and modded Eaglercraft clients made by the community."}
];
/* The lists in the edition dropdown on the Versions page, in order. intro/credit/site show above that list's cards.
   byVersion splits the list under Minecraft version headings (26.x, 1.14.x...), taken from each build's ver. */
window.EDITIONS = [
  {id:"java", name:"Java"},
  {id:"bedrock", name:"Bedrock"},
  {id:"modded", name:"Modded", byVersion:true},
  {id:"hylex", name:"Hylex", byVersion:true, intro:"Clients built with Minecraft mods ported to Eaglercraft, by the Hylex team. More are on the way.", credit:"Hylex Clients", site:"https://st4rf1re.space/"},
  {id:"official", name:"Official Modpacks", heading:"Eaglercraft Official Modpacks", intro:"The official Eagler Modpacks for Minecraft 1.6.4 with Forge, by lax1dude. Each pack comes in WASM (faster) and JS (works in more browsers). Switch between them on the info card.", credit:"lax1dude", site:"https://eaglercraft.com/"}
];
/* Official Eagler Modpacks: played straight from the copies in the Beacon Launcher repo on GitHub, pinned to one
   commit so they can't change under us. GitHub serves them as plain text, so js/gameload.js (and sw.js, once the
   app's service worker is running, as clients/_modpacks/...) turn them back into a web page. */
window.MODPACKS = "https://raw.githubusercontent.com/BeaconLauncher/BeaconLauncher.github.io/b6ee4b09a233fa46d6ea21c7f105f6c0fbc60893/mc/modpacks/";
window.VERSIONS = [
  {id:"26.3", image:"images/26-3.webp", pop:3, title:"26.3", name:"Eaglercraft 26.3", group:"vanilla", tag:"Newest",
   desc:"The latest update on eaglercraft.com, with the newest blocks, mobs and features, right in your browser.",
   scene:{sky:"#e8743b",sky2:"#5a1e1e",grass:"#7a9a3a",dirt:"#7a3d24",stone:"#6e5a58",leaf:"#4a6b22",sun:"#ffcf6b",seed:9},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=26.3",local:"clients/26.3/index.html",dl:""}]},
  {id:"26.2", image:"images/26-2.webp", pop:2, title:"26.2", name:"Eaglercraft 26.2", group:"vanilla",
   desc:"The previous big update on eaglercraft.com, with the latest blocks, mobs and features, right in your browser.",
   scene:{sky:"#f08a5d",sky2:"#5b3a8c",grass:"#6dbb45",dirt:"#86573a",stone:"#7a7684",leaf:"#3d8a2e",sun:"#ffd98a",seed:7},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=26.2",local:"clients/26.2/index.html",dl:"https://cdn.eaglercraft.net/objects/dl/26.2/eaglercraft-26.2-fe8f1237-d6714264.zip"}]},
  {id:"1.21.11", image:"images/1-21-11.webp", pop:4, title:"1.21.11", name:"Eaglercraft 1.21.11", group:"vanilla", tag:"New",
   desc:"Minecraft 1.21.11, the Mounts of Mayhem drop, in your browser. Spears, nautilus mounts and zombie horses.",
   scene:{sky:"#c65a5a",sky2:"#2b2f6b",grass:"#5a9a3a",dirt:"#8a5a34",stone:"#7d7d85",leaf:"#3f7f28",sun:"#ffe3a1",seed:111},
   builds:[{label:"WASM",play:"",local:"clients/1.21.11-wasm/index.html",dl:""},
           {label:"JS",play:"",local:"clients/1.21.11-js/index.html",dl:""}]},
  {id:"1.20.6", image:"images/1-20-6.webp", pop:5, title:"1.20.6", name:"EaglercraftX 1.20.6", group:"vanilla", tag:"New",
   desc:"Minecraft 1.20.6 in your browser, with armadillos, wolf armor, trial chambers and the crafter. WASM only, so it needs a recent Chrome, Edge or Firefox.",
   scene:{sky:"#7ec8f5",sky2:"#2f6fbf",grass:"#5a9a3a",dirt:"#8a5a34",stone:"#7d7d85",leaf:"#3f7f28",sun:"#fff3cf",seed:126},
   /* hosted on the second site (featherlauncher-clientextras), since this one is near the 1 GB limit */
   builds:[{label:"WASM",play:"",local:"https://eaglercraftlaunchers.github.io/featherlauncher-clientextras/1.20.6-wasm/index.html",dl:""}]},
  {id:"1.12.2", image:"images/1-12-2.webp", pop:6, title:"1.12.2", name:"Eaglercraft 1.12.2", group:"vanilla",
   desc:"The World of Color update. Concrete, glazed terracotta, parrots and the recipe book.",
   scene:{sky:"#7cc4f0",sky2:"#3f6fb5",grass:"#5fb33c",dirt:"#8a5a34",stone:"#8a8f98",leaf:"#2f7d2a",sun:"#fff6c8",seed:12},
   builds:[{label:"WASM",play:"https://eaglercraft.com/play?version=1.12.2-wasm",local:"clients/1.12.2-wasm/index.html",dl:"https://cdn.eaglercraft.net/objects/dl/1.12.2/eaglercraft1-12-wasm-62da5f39.zip"},
           {label:"JS",play:"https://eaglercraft.com/play?version=1.12.2",local:"clients/1.12.2-js/index.html",dl:"https://cdn.eaglercraft.net/objects/dl/1.12.2/eaglercraft1-12-62da5f39.zip"}]},
  {id:"1.8.8", image:"images/1-8-8.webp", pop:1, title:"1.8.8", name:"EaglercraftX 1.8.8", group:"vanilla", tag:"Popular",
   desc:"The favourite for servers and PvP. Classic combat, singleplayer worlds and playing with friends.",
   scene:{sky:"#9ad3f5",sky2:"#4a86c8",grass:"#5aa83a",dirt:"#8a5a34",stone:"#8a8f98",leaf:"#33802a",sun:"#ffffff",seed:3},
   builds:[{label:"WASM",play:"https://eaglercraft.com/play?version=1.8.8-wasm",local:"clients/1.8.8-wasm/index.html",dl:"https://cdn.eaglercraft.net/objects/dl/1.8.8/eaglercraft1-8-wasm-62da5f39.zip"},
           {label:"JS",play:"https://eaglercraft.com/play?version=1.8.8",local:"clients/1.8.8-js/index.html",dl:"https://cdn.eaglercraft.net/objects/dl/1.8.8/eaglercraft1-8-62da5f39.zip"}]},
  {id:"1.5.2", image:"images/1-5-2.webp", pop:7, title:"1.5.2", name:"Eaglercraft 1.5.2", group:"vanilla",
   desc:"The original Eaglercraft, the version that started it all. Simple, light and runs on almost anything.",
   scene:{sky:"#3b4a7a",sky2:"#141a33",grass:"#4f8f34",dirt:"#6e4a2e",stone:"#6c6f78",leaf:"#2a6324",sun:"#e8ecff",seed:21},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=1.5.2",local:"clients/1.5.2/index.html",dl:"https://cdn.eaglercraft.net/objects/dl/1.5.2/Eaglercraft_1.5.2-sp2.01_Offline.zip"}]},
  {id:"b1.7.3", image:"images/b1-7-3.webp", pop:8, title:"Beta 1.7.3", name:"Eaglercraft Beta 1.7.3", group:"vanilla",
   desc:"Old-school Minecraft as it was in 2011. No hunger, no End, just you and the world.",
   scene:{sky:"#8ec8ff",sky2:"#6aa0e8",grass:"#79c04a",dirt:"#94603a",stone:"#8d8d8d",leaf:"#4c9a2c",sun:"#ffffff",seed:42},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=b1.7.3",local:"clients/b1.7.3/index.html",dl:""}]},
  {id:"b1.3", image:"images/b1-3.webp", pop:9, title:"Beta 1.3", name:"Eaglercraft Beta 1.3", group:"vanilla",
   desc:"Even older Beta Minecraft, with beds, repeaters and the classic early-2011 feel.",
   scene:{sky:"#9ccfff",sky2:"#5f9de6",grass:"#7cc24c",dirt:"#94603a",stone:"#8d8d8d",leaf:"#4f9d2e",sun:"#ffffff",seed:33},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=b1.3",local:"clients/b1.3/index.html",dl:""}]},
  {id:"a1.2.6", image:"images/a1-2-6.webp", pop:10, title:"Alpha 1.2.6", name:"Eaglercraft Alpha 1.2.6", group:"vanilla",
   desc:"Minecraft from the Alpha days of 2010. The Nether had just arrived, and the world still felt brand new.",
   scene:{sky:"#7ea6e0",sky2:"#2f3a6e",grass:"#6aa83e",dirt:"#8a5a34",stone:"#7d7d85",leaf:"#3f7f28",sun:"#c8b8ff",seed:51},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=a1.2.6",local:"",dl:""}]},
  {id:"indev", image:"images/indev.webp", pop:11, title:"Indev", name:"Eaglercraft Indev", group:"vanilla",
   desc:"One of the earliest builds of Minecraft, from the very beginning. Small worlds and pure early-days building.",
   scene:{sky:"#a9c8ff",sky2:"#6a8fd8",grass:"#5fae3a",dirt:"#7d5233",stone:"#808080",leaf:"#3a8a26",sun:"#ffffff",seed:60},
   builds:[{label:"",play:"https://eaglercraft.com/play?version=indev",local:"clients/indev/index.html",dl:""}]},
  {id:"bedrock", image:"images/bedrock.webp", pop:12, title:"Bedrock", name:"Eaglercraft Bedrock", group:"vanilla", edition:"bedrock",
   desc:"Minecraft Bedrock Edition running right in your browser. It opens in its own tab, and the first start takes a while.",
   credit:"Jon",
   scene:{sky:"#b48cf0",sky2:"#4a3a9c",grass:"#4fae6a",dirt:"#9a5a3a",stone:"#7d7d85",leaf:"#2f8a4a",sun:"#ffe08a",seed:70},
   /* Jon's "cronus" build. The page only holds the loader: the game files (.pak) come from Jon's server (net).
      isolated: the page needs cross-origin isolation (coi-serviceworker.js next to it), which a page inside the
      launcher's frame can't get, so Play always opens it on its own (see L_isoHref below). */
   builds:[{label:"",play:"",local:"clients/bedrock/index.html",isolated:true,net:"https://feather.jonstearns00-3.workers.dev/",dl:""}]},
  /* ---------- Hylex clients (edition "hylex"): Minecraft mods ported to Eaglercraft, from st4rf1re.space.
     Their files are on the second site, https://eaglercraftlaunchers.github.io/featherlauncher-clientextras/
     Add a new release at the top of this block with edition:"hylex" and the same credit/site. ---------- */
  {id:"enhanced", image:"images/enhanced.webp", banner:"images/enhanced-banner.webp", pop:1, title:"Enhanced", name:"Enhanced Client", group:"modded", edition:"hylex", tag:"New",
   desc:"Eaglercraft 1.14.4 but better!", credit:"Hylex Clients", site:"https://st4rf1re.space/",
   scene:{sky:"#7f8cff",sky2:"#1c1f4a",grass:"#5aa84a",dirt:"#7a4a30",stone:"#767a8a",leaf:"#2d6d34",sun:"#e9ecff",seed:41},
   builds:[{ver:"1.14.4",label:"WASM",play:"",local:"https://eaglercraftlaunchers.github.io/featherlauncher-clientextras/enhanced-1.14.4-wasm/index.html",dl:""}]},
  {id:"modpackv1", image:"images/modpackv1.webp", banner:"images/modpackv1-banner.webp", pop:2, title:"Modpack V1", name:"Modpack Version 1", group:"modded", edition:"hylex",
   desc:"The Eaglercraft 1.14.4 Modpack Version 1, packed with mods ported from Minecraft.", credit:"Hylex Clients", site:"https://st4rf1re.space/",
   scene:{sky:"#6fc0a0",sky2:"#123a3a",grass:"#5aa84a",dirt:"#7a4a30",stone:"#767a8a",leaf:"#2d6d34",sun:"#eafff4",seed:52},
   builds:[{ver:"1.14.4",label:"WASM",play:"",local:"https://eaglercraftlaunchers.github.io/featherlauncher-clientextras/modpack-1.14.4-wasm/index.html",dl:""}]},
  {id:"festivecraft", image:"images/festivecraft.webp", banner:"images/festivecraft-banner.webp", pop:3, title:"FestiveCraft", name:"Halloween FestiveCraft", group:"modded", edition:"hylex",
   desc:"A spooky Halloween Eaglercraft 1.8.8 client.", credit:"Hylex Clients", site:"https://st4rf1re.space/",
   scene:{sky:"#ff8a3a",sky2:"#2a0f20",grass:"#5a7a2a",dirt:"#5a3020",stone:"#5a5058",leaf:"#3a4a1a",sun:"#ffd36b",seed:31},
   builds:[{ver:"1.8.8",label:"WASM",play:"",local:"https://eaglercraftlaunchers.github.io/featherlauncher-clientextras/festivecraft-1.8.8-wasm/index.html",dl:""}]},
  /* ---------- Eaglercraft Official Modpacks (edition "official"): the Eagler Modpacks for 1.6.4 by lax1dude.
     Their files come from window.MODPACKS (see EDITIONS above). ---------- */
  {id:"modpack-ultimate", image:"images/modpack-ultimate.webp", banner:"images/modpack-ultimate-banner.webp", pop:1, title:"Ultimate", name:"Ultimate Modpack", group:"modded", edition:"official",
   desc:"The biggest pack: every mod from the other packs in one game.", credit:"lax1dude", site:"https://eaglercraft.com/",
   scene:{sky:"#6a5acd",sky2:"#24184f",grass:"#4fae6a",dirt:"#7a4a2e",stone:"#6f6a80",leaf:"#2d7a3a",sun:"#ffd36b",seed:81},
   builds:[{ver:"1.6.4",label:"WASM",play:"",local:window.MODPACKS + "ultimate-wasm/index.html",dl:""},{ver:"1.6.4",label:"JS",play:"",local:window.MODPACKS + "ultimate/index.html",dl:""}]},
  {id:"modpack-explore", image:"images/modpack-explore.webp", banner:"images/modpack-explore-banner.webp", pop:2, title:"Explore", name:"Explore Modpack", group:"modded", edition:"official",
   desc:"Adventure mods with new places to find and things to fight.", credit:"lax1dude", site:"https://eaglercraft.com/",
   scene:{sky:"#59b7ff",sky2:"#12406e",grass:"#58b04a",dirt:"#7f5236",stone:"#7c8394",leaf:"#2f7d3a",sun:"#fff3c4",seed:101},
   builds:[{ver:"1.6.4",label:"WASM",play:"",local:window.MODPACKS + "explore-wasm/index.html",dl:""},{ver:"1.6.4",label:"JS",play:"",local:window.MODPACKS + "explore/index.html",dl:""}]},
  {id:"modpack-tech", image:"images/modpack-tech.webp", banner:"images/modpack-tech-banner.webp", pop:3, title:"Tech", name:"Tech Modpack", group:"modded", edition:"official",
   desc:"Machines, power and automation mods.", credit:"lax1dude", site:"https://eaglercraft.com/",
   scene:{sky:"#8a9bb0",sky2:"#263241",grass:"#5a8f4a",dirt:"#6a4a34",stone:"#8a8f99",leaf:"#2f6a34",sun:"#ffe9a8",seed:102},
   builds:[{ver:"1.6.4",label:"WASM",play:"",local:window.MODPACKS + "tech-wasm/index.html",dl:""},{ver:"1.6.4",label:"JS",play:"",local:window.MODPACKS + "tech/index.html",dl:""}]},
  {id:"modpack-magic", image:"images/modpack-magic.webp", banner:"images/modpack-magic-banner.webp", pop:4, title:"Magic", name:"Magic Modpack", group:"modded", edition:"official",
   desc:"Spells, wands and magic mods.", credit:"lax1dude", site:"https://eaglercraft.com/",
   scene:{sky:"#c06bff",sky2:"#2b0f4a",grass:"#4fa86a",dirt:"#6a3d52",stone:"#6e5f88",leaf:"#2d6d4a",sun:"#ffd6ff",seed:103},
   builds:[{ver:"1.6.4",label:"WASM",play:"",local:window.MODPACKS + "magic-wasm/index.html",dl:""},{ver:"1.6.4",label:"JS",play:"",local:window.MODPACKS + "magic/index.html",dl:""}]},
  {id:"modpack-skyfactory", image:"images/modpack-skyfactory.webp", banner:"images/modpack-skyfactory-banner.webp", pop:5, title:"Sky Factory", name:"Sky Factory Modpack", group:"modded", edition:"official",
   desc:"Start on a tiny island in the sky and build everything up from there.", credit:"lax1dude", site:"https://eaglercraft.com/",
   scene:{sky:"#7fd3ff",sky2:"#1e5d8a",grass:"#5ab84a",dirt:"#7a4a30",stone:"#8a8f99",leaf:"#2f7d3a",sun:"#ffffff",seed:104},
   builds:[{ver:"1.6.4",label:"WASM",play:"",local:window.MODPACKS + "skyfactory-wasm/index.html",dl:""},{ver:"1.6.4",label:"JS",play:"",local:window.MODPACKS + "skyfactory/index.html",dl:""}]},
  {id:"modpack-lite", image:"images/modpack-lite.webp", banner:"images/modpack-lite-banner.webp", pop:6, title:"Lite", name:"Lite Modpack", group:"modded", edition:"official",
   desc:"A smaller pack that runs better on slower computers and Chromebooks.", credit:"lax1dude", site:"https://eaglercraft.com/",
   scene:{sky:"#9fe0b0",sky2:"#1f4f3a",grass:"#62b85a",dirt:"#7a5236",stone:"#7c8890",leaf:"#348a3e",sun:"#f4fff0",seed:105},
   builds:[{ver:"1.6.4",label:"WASM",play:"",local:window.MODPACKS + "lite-wasm/index.html",dl:""},{ver:"1.6.4",label:"JS",play:"",local:window.MODPACKS + "lite/index.html",dl:""}]},
  {id:"modpack-vanilla", image:"images/modpack-vanilla.webp", banner:"images/modpack-vanilla-banner.webp", pop:7, title:"Vanilla+", name:"Vanilla+ Modpack", group:"modded", edition:"official",
   desc:"Feels like normal Minecraft, with a few handy mods added.", credit:"lax1dude", site:"https://eaglercraft.com/",
   scene:{sky:"#8fc8ff",sky2:"#2a4f88",grass:"#5ab04a",dirt:"#7f5236",stone:"#7c8394",leaf:"#2f7d3a",sun:"#fff7d0",seed:106},
   builds:[{ver:"1.6.4",label:"WASM",play:"",local:window.MODPACKS + "vanilla-wasm/index.html",dl:""},{ver:"1.6.4",label:"JS",play:"",local:window.MODPACKS + "vanilla/index.html",dl:""}]},
  /* ---------- Modded clients (edition "modded"). Fill in local once their game files are in clients/ ---------- */
  {id:"dylan", image:"images/dylan.webp", banner:"images/dylan-banner.webp", pop:23, title:"Dylan", name:"Dylan Client", group:"modded", edition:"modded", tag:"New",
   desc:"DylanClient, an Eaglercraft 26.3 client from the LumiMC community.",
   scene:{sky:"#8fb8ff",sky2:"#1d2f66",grass:"#4fa83a",dirt:"#7a4a30",stone:"#7a7f88",leaf:"#2c6d27",sun:"#fff6d8",seed:92},
   builds:[{ver:"26.3",label:"WASM",play:"",local:"clients/dylan-26.3/index.html",dl:""}]},
  {id:"chromium", image:"images/chromium.webp", banner:"images/chromium-banner.webp", pop:11, title:"Chromium", name:"Chromium Client", group:"modded", edition:"modded",
   desc:"A modded Eaglercraft client that brings Minecraft 26.2 to your browser, with mods built in. The Launcher lets you pick mods like Sodium and Iris shaders; Standard and Shaders start the game straight away.",
   scene:{sky:"#4aa8ff",sky2:"#0f3a7a",grass:"#4fb34a",dirt:"#7f5236",stone:"#7a8494",leaf:"#2b7d3a",sun:"#fff7c8",seed:88},
   site:"https://chromiumclient.com/",
   builds:[{ver:"26.2 · Launcher",label:"WASM",play:"",local:"https://eaglercraftlaunchers.github.io/featherlauncher-clientextras/chromium-26.2/Chromium%20Launcher.html",dl:""},
           {ver:"26.2 · Standard",label:"WASM",play:"",local:"https://eaglercraftlaunchers.github.io/featherlauncher-clientextras/chromium-26.2/Chromium-Client-vanilla.html",dl:""},
           {ver:"26.2 · Shaders",label:"WASM",play:"",local:"https://eaglercraftlaunchers.github.io/featherlauncher-clientextras/chromium-26.2/Chromium-Client-shaders.html",dl:""}]},
  {id:"resent", image:"images/resent.webp", banner:"images/resent-banner.webp", pop:13, title:"Resent", name:"Resent Client", group:"modded", edition:"modded", tag:"PvP",
   desc:"A popular 1.8.8 PvP client with keystrokes, a movable HUD and built-in PvP mods.",
   scene:{sky:"#ff6b6b",sky2:"#5a1030",grass:"#5aa83a",dirt:"#7a3d24",stone:"#6e5a5a",leaf:"#33802a",sun:"#ffe0e0",seed:82},
   builds:[{ver:"1.8.8",label:"WASM",play:"",local:"clients/resent-1.8.8-wasm/index.html",dl:""}]},
  {id:"astra", image:"images/astra.webp", banner:"images/astra-banner.webp", pop:14, title:"Astra", name:"Astra Client", group:"modded", edition:"modded",
   desc:"A client with a polished menu, cosmetics and PvP mods, for 1.8.8 and 1.12.2. Astra Client 2 for 1.8.8 is in the version list too.",
   scene:{sky:"#5fb4ff",sky2:"#1d2f6e",grass:"#56b04a",dirt:"#7f5236",stone:"#7c8394",leaf:"#2f7d3a",sun:"#e8f4ff",seed:83},
   builds:[{ver:"1.8.8",label:"WASM",play:"",local:"clients/astra-1.8.8-wasm/index.html",dl:""},{ver:"Astra 2 · 1.8.8",label:"WASM",play:"",local:"clients/astra2-1.8.8-wasm/index.html",dl:""},{ver:"1.8.8",label:"JS",play:"",local:"",dl:""},
           {ver:"1.12.2",label:"",play:"",local:"",dl:""}]},
  {id:"shadow", image:"images/shadow.webp", banner:"images/shadow-banner.webp", pop:15, title:"Shadow", name:"Shadow Client", group:"modded", edition:"modded",
   desc:"Shadow Client, an EaglercraftX 1.8.8 client.",
   scene:{sky:"#4a4a5e",sky2:"#121218",grass:"#3f7f34",dirt:"#5e3f2a",stone:"#5c5c66",leaf:"#24572a",sun:"#c8c8ff",seed:84},
   builds:[{ver:"1.8.8",label:"JS",play:"",local:"clients/shadow-1.8.8-js/index.html",dl:""}]},
  {id:"eaglerforge", image:"images/eaglerforge.webp", banner:"images/eaglerforge-banner.webp", pop:17, title:"Eaglerforge", name:"EaglerForge", group:"modded", edition:"modded",
   desc:"EaglercraftX 1.8.8 with a mod loader, so you can add JavaScript mods in the browser.",
   scene:{sky:"#f0a35d",sky2:"#5b2e1a",grass:"#6dab45",dirt:"#86573a",stone:"#857870",leaf:"#3d7a2e",sun:"#fff0c0",seed:86},
   builds:[{ver:"1.8.8",label:"JS",play:"",local:"clients/eaglerforge/index.html",dl:""}]},
  {id:"tuff", image:"images/tuff.webp", banner:"images/tuff-banner.webp", pop:18, title:"Tuff", name:"Tuff Client", group:"modded", edition:"modded",
   desc:"A 1.12.2-based Eaglercraft client from the TuffNET community.",
   scene:{sky:"#9ad36a",sky2:"#2e5a1e",grass:"#5aa83a",dirt:"#8a5a34",stone:"#8a8f98",leaf:"#33802a",sun:"#ffffe0",seed:87},
   builds:[{ver:"1.12.2",label:"WASM",play:"",local:"clients/tuff-1.12.2-wasm/index.html",dl:""},{ver:"1.12.2 Beta",label:"WASM",play:"",local:"clients/tuff-beta-1.12.2-wasm/index.html",dl:""}]},
  {id:"reflex", image:"images/reflex.webp", banner:"images/reflex-banner.webp", pop:19, title:"Reflex", name:"Reflex Client", group:"modded", edition:"modded",
   desc:"An EaglercraftX 1.8.8 PvP client.",
   scene:{sky:"#ff6b6b",sky2:"#3a0d14",grass:"#4f9a3a",dirt:"#7a4a30",stone:"#6e6670",leaf:"#2c6d27",sun:"#ffe0d0",seed:88},
   builds:[{ver:"1.8.8",label:"WASM",play:"",local:"clients/reflex-1.8.8-wasm/index.html",dl:""}]},
  {id:"pixel", image:"images/pixel.svg", banner:"images/pixel-banner.svg", pop:20, title:"Pixel", name:"Pixel Client", group:"modded", edition:"modded",
   desc:"An Eaglercraft 1.12.2 client.",
   scene:{sky:"#7d32e5",sky2:"#12062a",grass:"#4f9a3a",dirt:"#7a4a30",stone:"#6e6670",leaf:"#2c6d27",sun:"#e6d6ff",seed:89},
   builds:[{ver:"1.12.2",label:"WASM",play:"",local:"clients/pixel-1.12.2-wasm/index.html",dl:""}]},
  {id:"eb", image:"images/eb.webp", banner:"images/eb-banner.webp", pop:21, title:"EB", name:"EB Client", group:"modded", edition:"modded",
   desc:"An Eaglercraft client for Minecraft 1.14.4 and 1.8.8.",
   scene:{sky:"#5fb4ff",sky2:"#123a66",grass:"#4fa83a",dirt:"#7a4a30",stone:"#7a7f88",leaf:"#2c6d27",sun:"#fff4c8",seed:90},
   /* more EB versions: add another {ver:"x.y.z", ...} build here and the card gets a version picker */
   builds:[{ver:"1.14.4",label:"WASM",play:"",local:"clients/eb-1.14.4-wasm/index.html",dl:""},{ver:"1.8.8",label:"WASM",play:"",local:"clients/eb-1.8.8-wasm/index.html",dl:""}]},
  {id:"modern", image:"images/modern.webp", banner:"images/modern-banner.webp", pop:22, title:"Modern", name:"Modern Client", group:"modded", edition:"modded",
   desc:"An Eaglercraft 1.12.2 client. Needs a recent Chrome or Edge.",
   scene:{sky:"#6ad1e3",sky2:"#0f4a5a",grass:"#52a83a",dirt:"#7a4a30",stone:"#7a8088",leaf:"#2c6d27",sun:"#f4fff8",seed:91},
   builds:[{ver:"1.12.2",label:"WASM",play:"",local:"clients/modern-1.12.2-wasm/index.html",dl:""}]}
];
/* Where an isolated build (one that needs its own tab, like Bedrock) opens. On Vercel, vercel.json forwards the
   game's network calls (__cronus/) to the build's server, so the page needs nothing more. Anywhere else (GitHub
   Pages) the page is told to send them straight to that server instead. */
window.L_isoHref = function (b) {
  let u = b.local;
  if (b.net && !/\.vercel\.app$/.test(location.hostname))
    u += "?proxy=" + encodeURIComponent(b.net) + "&music=" + encodeURIComponent(b.net + "cronus-music.zip");
  return u;
};
