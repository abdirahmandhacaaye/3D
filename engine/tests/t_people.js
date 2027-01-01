function frame(t) {
  let s = rect(0, 0, W, H, '#f3e7d3') + rect(0, 820, W, 260, '#cdb89a');
  const people = [
    { id: 'hero', kid: true, hair: 'spiky', skin: C.skinB, shirt: C.orange, mood: 'shock', pose: 'idle' },
    { id: 'mom', hair: 'long', hairC: C.hairB, skin: C.skinA, shirt: C.teal, mood: 'smile', pose: 'hips' },
    { id: 'dad', hair: 'short', skin: C.skinC, shirt: '#6a7f9a', beard: true, mood: 'angry', pose: 'point', glasses: true },
    { id: 'papi', cap: true, old: true, hairC: C.hairG, beard: true, beardC: '#cfcfcf', skin: C.skinA, shirt: '#8a6a4a', pants: C.pantsG, mood: 'happy', pose: 'wave', glasses: true },
    { id: 'malik', kid: true, hair: 'short', skin: C.skinD, shirt: C.green, mood: 'sad', pose: 'phone' },
    { id: 'sis', kid: true, hair: 'ponytail', hairC: C.hairR, skin: C.skinA, shirt: C.pink, dress: true, mood: 'laugh', pose: 'cheer' },
    { id: 'boss', hair: 'side', skin: C.skinA, shirt: '#fff', vest: '#333a48', tie: C.red, mood: 'sly', pose: 'cross' },
  ];
  people.forEach((o, i) => { s += P(180 + i * 260, 900, Object.assign({ talk: i === 2 }, o), t); });
  return s;
}
