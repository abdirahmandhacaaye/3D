const VIDEO = {
  cast: {
    hero: { kid: true, hair: 'spiky', skin: C.skinB, shirt: C.orange },
    malik: { kid: true, hair: 'short', skin: C.skinD, shirt: C.green },
    ines: { kid: true, hair: 'long', hairC: C.hairK, skin: C.skinC, shirt: C.purple },
    prof: { hair: 'bun', hairC: '#6a4a3a', skin: C.skinA, shirt: '#c05a5a', glasses: true, dress: true },
    mamie: { hair: 'bun', hairC: C.hairG, skin: C.skinA, shirt: '#8a6ab0', glasses: true, old: true, dress: true },
    theo: { kid: true, hair: 'side', hairC: C.hairY, skin: C.skinA, shirt: '#7a8a9a', glasses: true },
    k1: { kid: true, hair: 'curly', skin: C.skinC, shirt: C.yellow },
    k2: { kid: true, hair: 'ponytail', hairC: C.hairR, skin: C.skinA, shirt: C.blue, dress: true },
  },
  badgeFor(S) { return S.bd ? ['PENSÉES', S.bd] : null; },
  shots: [
    // 1
    { t: 0, set: 'bedroom', so: { night: true }, cam: { type: 'MS', on: 'hero', z: 1.5 }, cast: [{ c: 'hero', x: 960, mood: 'shock', pose: 'phone', hold: 'phone', holdO: { screen: '#b89ae8' } }], fx: [{ k: 'drawW', fn: 'vibe', c: 'hero', dx: 70, dy: 40, sfx: 'buzz' }] },
    { at: "En direct", set: 'blank', so: { c: '#2a2440' }, cam: 'WS', cast: [], fx: [{ k: 'draw', fn: 'notifPhone', names: ['Malik', 'Inès', 'Maman', 'Lucas'], every: 1.4 }] },
    { at: "Tu crois que tu vas voir", set: 'schoolyard', cam: 'WS', cast: [{ c: 'malik', x: 400, mood: 'happy' }, { c: 'k1', x: 650, mood: 'smile' }, { c: 'hero', x: 960, mood: 'sly', pose: 'cross' }, { c: 'ines', x: 1300, mood: 'shy' }, { c: 'k2', x: 1600, mood: 'smile' }], fx: [{ k: 'emojiW', c: 'malik', e: '💭' }, { k: 'emojiW', c: 'ines', e: '💭', delay: .5 }, { k: 'emojiW', c: 'k1', e: '💭', delay: 1 }, { k: 'emojiW', c: 'k2', e: '💭', delay: 1.5 }] },
    { at: "Attends", set: 'blank', so: { c: '#2a2440' }, cam: 'WS', cast: [], fx: [{ k: 'big', v: '?', o: { size: 400, c: '#8a5cd0' } }] },
    { at: "ce n'est pas du tout celui", set: 'blank', so: { c: '#2a2440' }, cam: 'WS', cast: [], fx: [{ k: 'title', text: "Le téléphone qui montre qui pense à toi", sub: 'Et si… ?' }] },
    // 2
    { at: "Tout commence un mardi soir", bd: 'Mardi soir', set: 'bedroom', so: { night: true }, cam: 'WS', cast: [{ c: 'hero', x: 640, y: 610, lie: true, blanket: '#5b8fd6', mood: 'neutral', beats: [{ at: 'Ton téléphone vibre', mood: 'shock' }] }], items: [{ n: 'phone', x: 760, y: 600, r: 80, s: 1.4 }], fx: [{ k: 'drawW', fn: 'vibe', c: 'hero', at: 'vibre', until: 'Une application', x: 0 }] },
    { at: "Une application que tu n'as jamais", bd: 'Mardi soir', set: 'blank', so: { c: '#2a2440' }, cam: 'WS', cast: [], fx: [{ k: 'draw', fn: 'appInstall', sfx: 'sparkle' }] },
    { at: "Tu cliques", bd: 'Mardi soir', set: 'blank', so: { c: '#2a2440' }, cam: 'WS', cast: [], fx: [{ k: 'draw', fn: 'notifPhone', names: ['À partir de maintenant…'], extra: 'tu sauras qui pense à toi', every: 99 }] },
    { at: "Tu rigoles", bd: 'Mardi soir', set: 'bedroom', so: { night: true }, cam: { type: 'MS', on: 'hero' }, cast: [{ c: 'hero', x: 960, mood: 'laugh', pose: 'phone', hold: 'phone', holdO: { screen: '#b89ae8' }, beats: [{ at: 'Tu poses ton téléphone', pose: 'idle', hold: false, mood: 'smile' }, { at: 'Et là', mood: 'shock' }] }], fx: [{ k: 'thought', c: 'hero', e: '😂', at: 'Malik', until: 'Tu poses' }, { k: 'emojiW', x: 1250, y: 700, e: '📳', at: 'Une fois', size: 110 }, { k: 'emojiW', x: 1350, y: 600, e: '📳', at: 'Deux fois', size: 110 }, { k: 'emojiW', x: 1150, y: 560, e: '📳', at: 'Trois fois', size: 110 }] },
    // 3
    { at: "Les règles sont écrites", bd: 'Les règles', set: 'bedroom', so: { night: true }, cam: 'WS', cast: [], fx: [{ k: 'draw', fn: 'rulesPhone', sfx: 'ding' }] },
    { at: "Tu ne comprends pas encore pourquoi", bd: 'Mardi soir', set: 'bedroom', so: { night: true }, cam: { type: 'CU', on: 'hero' }, cast: [{ c: 'hero', x: 960, mood: 'worry', pose: 'phone', hold: 'phone', holdO: { screen: '#b89ae8' } }], fx: [{ k: 'vignette', a: .5 }] },
    // 4
    { at: "Le lendemain au collège", bd: 'Mercredi', set: 'schoolyard', cam: 'WS', cast: [{ c: 'hero', x: 700, mood: 'neutral', pose: 'phone', hold: 'phone', holdO: { screen: '#b89ae8' } }, { c: 'malik', x: 1200, mood: 'happy', pose: 'wave' }], items: [{ n: 'ball', x: 1000, y: 960 }] },
    { at: "Malik pense à toi", bd: 'Mercredi · 10 h', set: 'schoolyard', cam: 'WS', cast: [{ c: 'hero', x: 700, mood: 'sad', pose: 'shrug' }, { c: 'malik', x: 1200, mood: 'laugh', pose: 'point', flip: true }], items: [{ n: 'ball', x: 1700, y: 900 }], fx: [{ k: 'draw', fn: 'notifPhone', names: ['Malik'], x: 1650, y: 300, s: .5, at: 'Malik pense' }] },
    { at: "La prof de maths", bd: 'Mercredi · 11 h', set: 'classroom', so: { board: 'x² + 3x = ?' }, cam: 'WS', cast: [{ c: 'prof', x: 1350, mood: 'sly', pose: 'point', flip: true }, { c: 'hero', x: 500, mood: 'worry', sit: true, y: 980 }], fg: 'desks', fgo: { xs: [500] }, fx: [{ k: 'draw', fn: 'notifPhone', names: ['Mme Robert', 'Mme Robert', 'Mme Robert'], every: .7, x: 1650, y: 300, s: .5 }] },
    { at: "Et à la cantine", bd: 'Mercredi · 12 h', set: 'cantine', cam: 'WS', cast: [{ c: 'hero', x: 500, mood: 'neutral', sit: true, y: 900 }, { c: 'ines', x: 1440, mood: 'shy', sit: true, y: 900, flip: true, beats: [{ at: 'Elle pense à toi', look: -1 }] }], fg: 'cantineTables', fx: [{ k: 'draw', fn: 'notifPhone', names: ['Inès ❤'], x: 960, y: 330, s: .55, at: 'Inès' }, { k: 'emojiW', c: 'hero', e: '💓', at: 'Ton cœur explose', size: 110 }], sfx: [{ at: 'explose', s: 'heart' }] },
    { at: "Tu te retournes", bd: 'Mercredi · 12 h', set: 'cantine', cam: { type: 'MS', on: 'hero', z: 1.6 }, cast: [{ c: 'hero', x: 500, mood: 'shock', sit: true, y: 900, logo: '#f4c430', beats: [{ at: 'Super', mood: 'sad' }] }], fg: 'cantineTables', fgo: { xs: [480] }, sfx: [{ at: 'compote', s: 'boing' }] },
    // 5
    { at: "Le soir tu ouvres les statistiques", bd: 'Mercredi soir', set: 'bedroom', so: { night: true }, cam: { type: 'MS', on: 'hero' }, cast: [{ c: 'hero', x: 960, mood: 'smile', pose: 'phone', hold: 'phone', holdO: { screen: '#b89ae8' } }] },
    { at: "Il y a un classement", bd: 'Classement', set: 'bedroom', so: { night: true }, cam: 'WS', cast: [], fx: [{ k: 'draw', fn: 'rankPhone', rows: [['Mamie', '312'], ['Maman', '96'], ['Malik', '41'], ['Inès', '9']], reveal: 15 }] },
    { at: "Tu fais le calcul", bd: 'Mercredi soir', set: 'bedroom', so: { night: true }, cam: { type: 'CU', on: 'hero' }, cast: [{ c: 'hero', x: 960, mood: 'shock', pose: 'phone', hold: 'phone', holdO: { screen: '#b89ae8' } }], fx: [{ k: 'text', text: 'Toutes les 10 minutes', y: 160, o: { size: 72, fill: '#f4c430' } }] },
    { at: "Ta mamie qui vit seule", bd: 'Chez Mamie', set: 'mamie', cam: { type: 'WS', push: .08 }, cast: [{ c: 'mamie', x: 520, sit: true, y: 830, mood: 'smile', pose: 'phone', hold: 'phone', look: .4 }], fx: [{ k: 'thought', c: 'mamie', e: '🧒', w: 220, h: 160 }] },
    // 6
    { at: "Et ça ce n'est pas qu'une histoire", set: 'blank', so: { c: '#e9f3ec' }, cam: 'WS', cast: [], fx: [{ k: 'fact', title: 'Dans la vraie vie', lines: ['On sous-estime à quel point un petit message fait plaisir.', 'Ceux qui le reçoivent sont bien plus touchés qu\'on ne le croit.'], source: 'Liu, Rim, Min & Min — « The surprise of reaching out », 2022' }] },
    { at: "Un message de dix secondes", set: 'mamie', cam: 'WS', cast: [{ c: 'mamie', x: 520, sit: true, y: 830, mood: 'happy', pose: 'phone', hold: 'phone' }], fx: [{ k: 'sparkle', c: 'mamie' }] },
    // 7
    { at: "Alors tu fais un truc", bd: 'Jeudi soir', set: 'bedroom', so: { night: true }, cam: { type: 'MS', on: 'hero' }, cast: [{ c: 'hero', x: 960, mood: 'worry', pose: 'phone', hold: 'phone', holdO: { screen: '#4ee08a' } }] },
    { at: "Ça sonne une fois", bd: 'Jeudi soir', set: 'callSplit', cam: 'WS', cast: [{ c: 'hero', x: 480, mood: 'worry', pose: 'phone', hold: 'phone', talk: ['Non je voulais', 'parler'], beats: [{ at: 'elle rit', mood: 'laugh' }] }, { c: 'mamie', x: 1440, mood: 'worry', pose: 'phone', hold: 'phone', flip: true, talk: ['Mon chéri', 'quelque chose'], beats: [{ at: 'Il y a un silence', mood: 'cry' }, { at: 'elle rit', mood: 'laugh' }] }], fx: [{ k: 'speech', c: 'mamie', text: 'Mon chéri ? Il s\'est passé quelque chose ?', at: 'Mon chéri', until: 'Tu dis', o: { max: 20 } }, { k: 'speech', c: 'hero', text: 'Non. Je voulais juste te parler.', at: 'Non je voulais', until: 'Il y a un silence', o: { max: 18 } }] },
    { at: "Et vous parlez pendant une heure", bd: 'Jeudi · 21 h', set: 'callSplit', cam: 'WS', cast: [{ c: 'hero', x: 480, mood: 'laugh', pose: 'phone', hold: 'phone' }, { c: 'mamie', x: 1440, mood: 'laugh', pose: 'phone', hold: 'phone', flip: true }], fx: [{ k: 'thought', c: 'mamie', e: '🌻', at: 'jardin', w: 200, h: 150 }, { k: 'thought', c: 'hero', e: '🏫', at: 'école', w: 200, h: 150 }, { k: 'emojiW', x: 960, y: 300, e: '😂', at: 'terre', size: 140 }] },
    // 8
    { at: "Le jeudi tu remarques", bd: 'Jeudi', set: 'cantine', cam: 'WS', cast: [{ c: 'hero', x: 480, sit: true, y: 900, mood: 'neutral', pose: 'phone', hold: 'phone' }, { c: 'malik', x: 300, sit: true, y: 900, mood: 'laugh' }, { c: 'k1', x: 660, sit: true, y: 900, mood: 'happy' }, { c: 'theo', x: 1440, sit: true, y: 900, mood: 'sad', lookY: 1 }], fg: 'cantineTables' },
    { at: "Théo", bd: 'Jeudi', set: 'cantine', cam: { type: 'MS', on: 'theo', z: 1.6 }, cast: [{ c: 'theo', x: 1440, sit: true, y: 900, mood: 'sad', lookY: 1 }], fg: 'cantineTables', fgo: { xs: [1440] }, fx: [{ k: 'draw', fn: 'rankPhone', rows: [['Théo', '0']], reveal: 99, at: 'Personne ne pense' }] },
    { at: "Tu le regardes", bd: 'Jeudi', set: 'cantine', cam: { type: 'WS', push: .1 }, cast: [{ c: 'theo', x: 1440, sit: true, y: 900, mood: 'sad', lookY: 1 }, { c: 'hero', x: 480, sit: true, y: 900, mood: 'sad', look: 1 }], fg: 'cantineTables', fx: [{ k: 'vignette', a: .45 }] },
    // 9
    { at: "Le vendredi à la cantine", bd: 'Vendredi · 12 h', set: 'cantine', cam: 'WS', cast: [{ c: 'malik', x: 360, sit: true, y: 900, mood: 'happy', pose: 'wave', beats: [{ at: 'Tu continues', mood: 'shock', pose: 'idle' }] }, { c: 'theo', x: 1520, sit: true, y: 900, mood: 'sad', lookY: 1 }, { c: 'hero', x: 600, mood: 'smile', pose: 'holdBoth', hold: 'tray', walkTo: [1280, 'Tu continues', 2.4] }], fg: 'cantineTables', fgo: { xs: [480, 1440] } },
    { at: "Tu t'assois en face de Théo", bd: 'Vendredi · 12 h', set: 'cantine', cam: { type: 'MS', x: 1440, y: 560, z: 1.5 }, cast: [{ c: 'hero', x: 1300, sit: true, y: 900, mood: 'smile', talk: ['Salut', 'toi'] }, { c: 'theo', x: 1580, sit: true, y: 900, mood: 'shock', flip: true, beats: [{ at: 'Il sourit', mood: 'happy' }] }], fg: 'cantineTables', fgo: { xs: [1440] }, fx: [{ k: 'speech', c: 'hero', text: 'Salut. Tu joues au foot, toi ?', at: 'Salut', until: 'Il sourit', o: { max: 18 } }] },
    { at: "Le soir quand tu ouvres", bd: 'Vendredi soir', set: 'bedroom', so: { night: true }, cam: 'WS', cast: [], fx: [{ k: 'draw', fn: 'rankPhone', rows: [['Mamie', '598'], ['Maman', '170'], ['Théo', '47'], ['Malik', '63']], reveal: 99 }, { k: 'sparkle', x: 960, y: 560, r: 300, at: 'Théo' }] },
    // 10
    { at: "Le septième jour", bd: 'Jour 7', set: 'bedroom', cam: 'WS', cast: [], fx: [{ k: 'draw', fn: 'lastQuestion', sfx: 'ding' }] },
    { at: "Ton téléphone redevient normal", bd: 'Jour 7', set: 'bedroom', cam: { type: 'MS', on: 'hero' }, cast: [{ c: 'hero', x: 960, mood: 'neutral', pose: 'phone', hold: 'phone', beats: [{ at: 'Tu ouvres tes messages', mood: 'smile' }] }] },
    { at: "Et tu écris à ta mamie", bd: 'Jour 7', set: 'bedroom', cam: 'WS', cast: [], fx: [{ k: 'draw', fn: 'chatMamie', sfx: 'pop' }], sfx: [{ at: 'onze cœurs', s: 'sparkle' }] },
    // 11
    { at: "Parfois les gens qui pensent", set: 'mamie', cam: { type: 'WS', push: .06 }, cast: [{ c: 'mamie', x: 520, sit: true, y: 830, mood: 'happy', pose: 'phone', hold: 'phone' }, { c: 'hero', x: 1200, mood: 'happy', pose: 'wave', enter: 'R' }], fx: [{ k: 'emojiW', c: 'mamie', e: '❤', size: 100 }] },
    { at: "Et toi", set: 'blank', so: { c: '#2a2440' }, cam: 'WS', cast: [], fx: [{ k: 'title', text: 'Et toi ? Qui serait en première place ?', sub: 'Dis-le en commentaire 👇', o: { size: 84 } }] },
    { at: "Et envoie un petit message", set: 'blank', so: { c: '#2a2440' }, cam: 'WS', cast: [], fx: [{ k: 'draw', fn: 'notifPhone', names: ['Toi'], extra: 'Je pense à toi ❤', every: 99 }] },
    { at: "Abonne-toi", set: 'blank', so: { c: '#20243a' }, cam: 'WS', cast: [{ c: 'hero', x: 960, y: 1000, mood: 'happy', pose: 'wave' }], fx: [{ k: 'text', text: 'ZAPOVIA', y: 200, o: { size: 120, fill: '#f4c430', stroke: '#e5484d' } }, { k: 'text', text: 'Un nouveau pouvoir chaque semaine', y: 300, o: { size: 54, fill: '#fff', stroke: '#20243a' } }, { k: 'sparkle', x: 960, y: 420, r: 300 }] },
  ],
};
