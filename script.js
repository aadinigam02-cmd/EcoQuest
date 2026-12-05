window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const gameWrap = document.getElementById('gameWrap');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const plantTreeBtn = document.getElementById('plantTreeBtn');
  const buySolarBtn = document.getElementById('buySolarBtn');
  const buyWindBtn = document.getElementById('buyWindBtn');
  const modal = document.getElementById('modal');
  const modalTitle = document.getElementById('modalTitle');
  const modalNote = document.getElementById('modalNote');
  const modalSubLabel = document.getElementById('modalSubLabel');
  const modalFact = document.getElementById('modalFact');
  const modalClose = document.getElementById('modalClose');
  const toast = document.getElementById('toast');
  const victoryBanner = document.getElementById('victoryBanner');

  const FIX_NOTES = [
    {
      id: 'solar',
      title: 'Note #1: Solar Roof & Battery Power',
      note: 'HOW TO FIX FACTORIES: Walk up to any smoky Factory and press E (or click it) to install rooftop solar panels and clean batteries!',
      fact: 'Every single hour, enough sunlight hits Earth to power the entire world for a whole year! Solar panels turn sunlight straight into electricity with zero smoke.'
    },
    {
      id: 'wind',
      title: 'Note #2: Island Wind Turbines',
      note: 'HOW TO FIX FACTORIES: Use this blueprint on polluting Factories to replace noisy diesel generators with giant spinning wind turbines!',
      fact: 'One big wind turbine spinning in a steady ocean breeze can make enough clean electricity to power about 1,400 homes—and wind never runs out!'
    },
    {
      id: 'heatpump',
      title: 'Note #3: Electric Heat Pumps',
      note: 'HOW TO FIX FACTORIES: Interact with remaining Factories (press E) to upgrade old coal furnaces into super-efficient electric heat pumps!',
      fact: 'Burning fossil fuels releases carbon dioxide that traps heat around Earth like a thick blanket. Electric heat pumps cut factory pollution by up to 80%!'
    },
    {
      id: 'compost',
      title: 'Note #4: Super-Soil Composting',
      note: 'HOW TO FIX TRASH PILES: Walk up to any Trash Pile and press E (or click it) to turn food scraps and leaves into nutrient-rich garden soil!',
      fact: 'Food scraps buried in landfills rot without oxygen and make methane—a gas 25 times stronger at trapping heat than carbon dioxide! Composting turns waste into plant food.'
    },
    {
      id: 'recycle',
      title: 'Note #5: Closed-Loop Recycling',
      note: 'HOW TO FIX TRASH PILES: Use this note on Trash Piles (press E) to sort cans, bottles, and cardboard so factories can reuse them forever!',
      fact: 'Recycling just one aluminum soda can saves enough electricity to run a TV or game console for 3 whole hours!'
    },
    {
      id: 'reforest',
      title: 'Note #6: Zero-Waste & Tree Planting',
      note: 'HOW TO FIX TRASH PILES: Interact with Trash Piles (press E) to clear plastic litter and plant native trees that shelter returning island wildlife!',
      fact: 'A single full-grown tree absorbs around 48 pounds of carbon dioxide every year while breathing out fresh oxygen for us and giving animals safe homes.'
    }
  ];

  const NPC_FIRST_NAMES = [
    'Maya', 'Leo', 'Aria', 'Mateo', 'Zoe', 'Noah', 'Chloe', 'Liam', 'Sora', 'Lucas',
    'Nia', 'Owen', 'Elena', 'Caleb', 'Amara', 'Julian', 'Mila', 'Ethan', 'Isla', 'Kai',
    'Ruby', 'Ezra', 'Hana', 'Theo', 'Layla', 'Jasper', 'Nora', 'Felix', 'Iris', 'Aiden',
    'Tessa', 'Rowan', 'Clara', 'Milo', 'Freya', 'Simon', 'Vera', 'Oscar', 'Lydia', 'Devon'
  ];
  const NPC_LAST_NAMES = [
    'Breeze', 'Brook', 'Cedar', 'Dune', 'Fern', 'Grove', 'Harbor', 'Lark', 'Meadow', 'Moss',
    'Oak', 'Pebble', 'Pine', 'Reed', 'Ridge', 'River', 'Sage', 'Shell', 'Sky', 'Stone',
    'Sunny', 'Tide', 'Vale', 'Wave', 'Willow', 'Wren'
  ];
  const NPC_TOPICS = [
    {
      problem: 'Factory smoke fills the island air with carbon dioxide and soot.',
      action: 'You tell them how switching to rooftop solar panels and wind turbines makes clean electricity without burning fossil fuels!'
    },
    {
      problem: 'Rotting food scraps in trash piles release methane gas into the atmosphere.',
      action: 'You explain how backyard composting turns banana peels and leaves into rich garden soil instead of greenhouse gas!'
    },
    {
      problem: 'Single-use plastic bottles and aluminum cans are piling up along the coast.',
      action: 'You show them how sorting recyclables and bringing reusable bottles saves huge amounts of energy and keeps beaches clean!'
    },
    {
      problem: 'Cutting down trees leaves birds and foxes with nowhere to live.',
      action: 'You invite them to plant native saplings around the island so trees can absorb carbon dioxide and shelter wildlife!'
    }
  ];

  const usedNpcNames = new Set();
  const unlockedFixes = new Set();
  const visitedBiomes = new Set(['meadow']);
  const keys = {};
  const chunks = new Map();
  const smokeParticles = [];
  const wildlife = [];
  const plantedTrees = [];
  const builtRenewables = [];

  let ecoPoints = 20;
  let treesPlantedCount = 0;
  let solarBuiltCount = 0;
  let windBuiltCount = 0;
  let npcsEducatedCount = 0;
  let factoriesCleaned = 0;
  let trashCleaned = 0;
  let won = false;
  let lastTime = performance.now();
  let turbineAngle = 0;

  const player = { x: 0, y: 0, speed: 245, bob: 0, facing: 1 };
  const CHUNK_SIZE = 500;

  fullscreenBtn.onclick = () => {
    const exp = gameWrap.classList.toggle('expanded');
    fullscreenBtn.textContent = exp ? '🗗 Exit Big Screen' : '⛶ Big Screen';
    canvas.focus();
  };

  function hash2(x, y) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function generateUniqueNpcName(seedA, seedB) {
    for (let attempt = 0; attempt < 200; attempt++) {
      const fIdx = Math.abs(seedA * 17 + seedB * 31 + attempt * 7) % NPC_FIRST_NAMES.length;
      const lIdx = Math.abs(seedA * 23 + seedB * 13 + attempt * 11) % NPC_LAST_NAMES.length;
      const fullName = NPC_FIRST_NAMES[fIdx] + ' ' + NPC_LAST_NAMES[lIdx];
      if (!usedNpcNames.has(fullName)) {
        usedNpcNames.add(fullName);
        return fullName;
      }
    }
    const fallback = 'Ranger #' + (usedNpcNames.size + 1);
    usedNpcNames.add(fallback);
    return fallback;
  }

  function getBiome(cx, cy) {
    if (cx === 0 && cy === 0) return 'meadow';
    const v = hash2(cx * 3 + 7, cy * 5 - 11);
    if (v < 0.34) return 'meadow';
    if (v < 0.68) return 'forest';
    return 'beach';
  }

  function getChunk(cx, cy) {
    const key = cx + ',' + cy;
    if (chunks.has(key)) return chunks.get(key);
    const entities = [];
    const bx = cx * CHUNK_SIZE;
    const by = cy * CHUNK_SIZE;
    const biome = getBiome(cx, cy);
    const decorCount = biome === 'forest' ? 7 : 4;

    for (let i = 0; i < decorCount; i++) {
      entities.push({
        kind: 'decor',
        biome: biome,
        x: bx + 40 + hash2(cx + i * 11, cy + 2) * 420,
        y: by + 40 + hash2(cx + 3, cy + i * 19) * 420,
        size: 12 + hash2(cx + i, cy - i) * 10
      });
    }

    if ((cx === 0 && cy === 0) || hash2(cx + 101, cy - 57) > 0.42) {
      const unfound = FIX_NOTES.filter(n => !unlockedFixes.has(n.id));
      const note = unfound.length
        ? unfound[Math.abs(cx * 5 + cy * 11) % unfound.length]
        : FIX_NOTES[Math.abs(cx * 7 + cy * 13) % FIX_NOTES.length];
      entities.push({
        kind: 'chest',
        noteId: note.id,
        opened: false,
        x: bx + 115 + hash2(cx, cy + 3) * 270,
        y: by + 115 + hash2(cx + 5, cy) * 270
      });
    }

    if (hash2(cx + 19, cy + 41) > 0.34) {
      entities.push({
        kind: 'factory',
        cleaned: false,
        x: bx + 90 + hash2(cx + 17, cy + 9) * 320,
        y: by + 90 + hash2(cx + 4, cy + 23) * 320
      });
    }

    const trashCount = hash2(cx + 83, cy + 29) > 0.3 ? (hash2(cx + 13, cy + 67) > 0.65 ? 2 : 1) : 0;
    for (let i = 0; i < trashCount; i++) {
      entities.push({
        kind: 'trash',
        cleaned: false,
        x: bx + 80 + hash2(cx + i * 31, cy + 15) * 340,
        y: by + 80 + hash2(cx + 8, cy + i * 37) * 340
      });
    }

    if ((cx === 0 && cy === 0) || hash2(cx + 47, cy + 73) > 0.38) {
      const npcName = generateUniqueNpcName(cx + 19, cy + 29);
      const topic = NPC_TOPICS[Math.abs(cx * 11 + cy * 17) % NPC_TOPICS.length];
      entities.push({
        kind: 'npc',
        name: npcName,
        topic: topic,
        educated: false,
        x: bx + 130 + hash2(cx + 21, cy + 14) * 240,
        y: by + 130 + hash2(cx + 9, cy + 43) * 240,
        shirtColor: ['#ec4899', '#8b5cf6', '#14b8a6', '#f97316', '#3b82f6'][Math.abs(cx + cy) % 5]
      });
    }

    const chunk = { cx: cx, cy: cy, biome: biome, entities: entities };
    chunks.set(key, chunk);
    return chunk;
  }

  function getNearbyChunks(r) {
    const pcx = Math.floor(player.x / CHUNK_SIZE);
    const pcy = Math.floor(player.y / CHUNK_SIZE);
    const list = [];
    for (let cx = pcx - r; cx <= pcx + r; cx++) {
      for (let cy = pcy - r; cy <= pcy + r; cy++) {
        list.push(getChunk(cx, cy));
      }
    }
    return list;
  }

  function getNearbyEntities(r) {
    const list = [];
    for (const c of getNearbyChunks(r)) {
      for (const e of c.entities) list.push(e);
    }
    return list;
  }

  function spawnWildlife(x, y) {
    const icons = ['🦊', '🐢', '🐇', '🦜', '🦋'];
    wildlife.push({
      icon: icons[wildlife.length % icons.length],
      x: x + (Math.random() - 0.5) * 30,
      y: y + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 35,
      vy: (Math.random() - 0.5) * 35,
      timer: 2
    });
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function openDialogModal(title, topBoxText, subLabel, bottomBoxText) {
    modalTitle.textContent = title;
    modalNote.textContent = topBoxText;
    modalSubLabel.textContent = subLabel;
    modalFact.textContent = bottomBoxText;
    modal.classList.add('open');
  }

  function closeModal() {
    modal.classList.remove('open');
    canvas.focus();
  }

  modalClose.onclick = closeModal;

  function plantTreeAction() {
    if (modal.classList.contains('open')) return;
    const tooClose = plantedTrees.some(t => Math.hypot(t.x - player.x, t.y - player.y) < 34);
    if (tooClose) {
      showToast('Move a few steps away before planting another tree!');
      return;
    }
    plantedTrees.push({ x: player.x, y: player.y + 8 });
    treesPlantedCount++;
    ecoPoints += 10;
    if (treesPlantedCount % 2 === 0) spawnWildlife(player.x, player.y);
    showToast('🌱 Tree planted! +10 Eco-Points earned!');
    updateHud();
    canvas.focus();
  }

  function buildSolarAction() {
    if (modal.classList.contains('open')) return;
    if (ecoPoints < 30) {
      showToast('Need 30 Eco-Points! Plant trees (T) or teach residents (E) to earn points.');
      return;
    }
    ecoPoints -= 30;
    solarBuiltCount++;
    builtRenewables.push({ kind: 'solar', x: player.x, y: player.y + 10 });
    spawnWildlife(player.x, player.y);
    showToast('☀️ Solar Panel built! Clean power added to the island!');
    updateHud();
    canvas.focus();
  }

  function buildWindAction() {
    if (modal.classList.contains('open')) return;
    if (ecoPoints < 50) {
      showToast('Need 50 Eco-Points! Plant trees (T) or teach residents (E) to earn points.');
      return;
    }
    ecoPoints -= 50;
    windBuiltCount++;
    builtRenewables.push({ kind: 'wind', x: player.x, y: player.y + 10 });
    spawnWildlife(player.x, player.y);
    showToast('🌬️ Wind Turbine built! Clean wind energy online!');
    updateHud();
    canvas.focus();
  }

  plantTreeBtn.onclick = plantTreeAction;
  buySolarBtn.onclick = buildSolarAction;
  buyWindBtn.onclick = buildWindAction;

  function updateHud() {
    const notesCount = unlockedFixes.size;
    const totalNotes = FIX_NOTES.length;
    let active = 0;
    let cleaned = 0;
    for (const c of chunks.values()) {
      for (const e of c.entities) {
        if (e.kind === 'factory' || e.kind === 'trash') {
          if (e.cleaned) cleaned++;
          else active++;
        }
      }
    }

    const noteScore = (notesCount / totalNotes) * 50;
    const cleanScore = (cleaned / Math.max(1, cleaned + active)) * 30;
    const buildBonus = Math.min(20, treesPlantedCount * 2 + solarBuiltCount * 4 + windBuiltCount * 5 + npcsEducatedCount * 3);
    let sust = Math.round(noteScore + cleanScore + buildBonus);
    if (notesCount === totalNotes && active === 0) sust = 100;
    else if (sust >= 100) sust = 99;

    document.getElementById('sustBar').style.width = sust + '%';
    document.getElementById('sustText').textContent = sust + '%';
    document.getElementById('pointsText').textContent = String(ecoPoints);
    document.getElementById('notesText').textContent = notesCount + ' / ' + totalNotes;
    document.getElementById('sourcesText').textContent = String(active);
    document.getElementById('wildlifeText').textContent = String(wildlife.length);

    const bBiome = document.getElementById('badge-biome');
    bBiome.textContent = '🧭 Biome Explorer (' + visitedBiomes.size + '/3)';
    if (visitedBiomes.size >= 3) bBiome.classList.add('earned');

    const bTrees = document.getElementById('badge-trees');
    bTrees.textContent = '🌳 Tree Planter (' + Math.min(5, treesPlantedCount) + '/5)';
    if (treesPlantedCount >= 5) bTrees.classList.add('earned');

    const bSolar = document.getElementById('badge-solar');
    bSolar.textContent = '☀️ Solar Builder (' + Math.min(3, solarBuiltCount) + '/3)';
    if (solarBuiltCount >= 3) bSolar.classList.add('earned');

    const bWind = document.getElementById('badge-wind');
    bWind.textContent = '🌬️ Wind Engineer (' + Math.min(3, windBuiltCount) + '/3)';
    if (windBuiltCount >= 3) bWind.classList.add('earned');

    const bNpc = document.getElementById('badge-npc');
    bNpc.textContent = '🗣️ Community Educator (' + Math.min(3, npcsEducatedCount) + '/3)';
    if (npcsEducatedCount >= 3) bNpc.classList.add('earned');

    if (notesCount >= 1) document.getElementById('badge-chest').classList.add('earned');
    if (factoriesCleaned >= 1) document.getElementById('badge-clean').classList.add('earned');
    if (trashCleaned >= 1) document.getElementById('badge-recycle').classList.add('earned');
    if (wildlife.length >= 3) document.getElementById('badge-wildlife').classList.add('earned');
    if (sust >= 100) {
      document.getElementById('badge-master').classList.add('earned');
      if (!won) {
        won = true;
        victoryBanner.classList.add('show');
        showToast('🏆 100% Sustainable!');
      }
    }
  }

  function openChest(e) {
    const unfound = FIX_NOTES.filter(n => !unlockedFixes.has(n.id));
    let note = FIX_NOTES.find(n => n.id === e.noteId) || FIX_NOTES[0];
    if (!e.opened && unlockedFixes.has(note.id) && unfound.length) {
      note = unfound[0];
      e.noteId = note.id;
    }
    if (!e.opened) {
      e.opened = true;
      unlockedFixes.add(note.id);
      ecoPoints += 15;
      showToast('Unlocked ' + note.title + '! (+15 Eco-Points)');
    }
    openDialogModal(note.title, note.note, '🌎 Kid Science Fact', note.fact);
    updateHud();
  }

  function talkToNpc(e) {
    if (!e.educated) {
      e.educated = true;
      npcsEducatedCount++;
      ecoPoints += 20;
      spawnWildlife(e.x, e.y);
      showToast('🗣️ You taught ' + e.name + ' how to stop pollution! (+20 Eco-Points)');
    }
    openDialogModal(
      'Talking with ' + e.name,
      e.name + ' says: "' + e.topic.problem + ' What can I do to help?"',
      '💡 How You Help ' + e.name,
      e.topic.action + ' ' + e.name + ' promises to share this with neighbors and help keep the island clean!'
    );
    updateHud();
  }

  function interact(e) {
    if (Math.hypot(e.x - player.x, e.y - player.y) > 82) {
      showToast('Walk closer and press E!');
      return;
    }
    if (e.kind === 'chest') { openChest(e); return; }
    if (e.kind === 'npc') { talkToNpc(e); return; }
    if (e.kind === 'factory') {
      if (e.cleaned) { showToast('Already powered by clean renewable energy!'); return; }
      if (!['solar', 'wind', 'heatpump'].some(id => unlockedFixes.has(id))) {
        showToast('Find a Factory fix note in a chest first!');
        return;
      }
      e.cleaned = true;
      factoriesCleaned++;
      ecoPoints += 15;
      spawnWildlife(e.x, e.y);
      showToast('⚡ Factory converted to clean energy! (+15 Eco-Points)');
      updateHud();
    }
    if (e.kind === 'trash') {
      if (e.cleaned) { showToast('Already composted, recycled & reforested!'); return; }
      if (!['compost', 'recycle', 'reforest'].some(id => unlockedFixes.has(id))) {
        showToast('Find a Trash fix note in a chest first!');
        return;
      }
      e.cleaned = true;
      trashCleaned++;
      ecoPoints += 15;
      spawnWildlife(e.x, e.y);
      showToast('♻️ Trash cleared & trees planted! (+15 Eco-Points)');
      updateHud();
    }
  }

  canvas.onclick = (ev) => {
    canvas.focus();
    if (modal.classList.contains('open')) return;
    const r = canvas.getBoundingClientRect();
    const wx = (ev.clientX - r.left) * (canvas.width / r.width) - canvas.width / 2 + player.x;
    const wy = (ev.clientY - r.top) * (canvas.height / r.height) - canvas.height / 2 + player.y;
    const hit = getNearbyEntities(1).find(e => e.kind !== 'decor' && Math.hypot(e.x - wx, e.y - wy) <= 40);
    if (hit) interact(hit);
  };

  window.onkeydown = (ev) => {
    const k = ev.key.toLowerCase();
    if (modal.classList.contains('open')) {
      if (k === 'e' || k === ' ' || k === 'enter' || k === 'escape') {
        ev.preventDefault();
        closeModal();
      }
      return;
    }
    keys[k] = true;
    if (k === 'e') {
      ev.preventDefault();
      const near = getNearbyEntities(1)
        .filter(e => e.kind !== 'decor')
        .sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))[0];
      if (near && Math.hypot(near.x - player.x, near.y - player.y) <= 82) interact(near);
      else showToast('Walk near a resident, chest, factory, or trash pile and press E!');
    } else if (k === 't') {
      ev.preventDefault();
      plantTreeAction();
    } else if (k === '1') {
      ev.preventDefault();
      buildSolarAction();
    } else if (k === '2') {
      ev.preventDefault();
      buildWindAction();
    }
  };

  window.onkeyup = (ev) => {
    keys[ev.key.toLowerCase()] = false;
  };

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    turbineAngle += dt * 3.2;

    if (!modal.classList.contains('open')) {
      let vx = 0;
      let vy = 0;
      if (keys['w'] || keys['arrowup']) vy -= 1;
      if (keys['s'] || keys['arrowdown']) vy += 1;
      if (keys['a'] || keys['arrowleft']) { vx -= 1; player.facing = -1; }
      if (keys['d'] || keys['arrowright']) { vx += 1; player.facing = 1; }
      if (vx || vy) {
        const len = Math.hypot(vx, vy);
        player.x += (vx / len) * player.speed * dt;
        player.y += (vy / len) * player.speed * dt;
        player.bob += dt * 12;

        const pcx = Math.floor(player.x / CHUNK_SIZE);
        const pcy = Math.floor(player.y / CHUNK_SIZE);
        const currentBiome = getBiome(pcx, pcy);
        if (!visitedBiomes.has(currentBiome)) {
          visitedBiomes.add(currentBiome);
          showToast('🧭 Discovered the ' + currentBiome.toUpperCase() + ' biome!');
          updateHud();
        }
      }
      const chest = getNearbyEntities(1).find(e => e.kind === 'chest' && !e.opened && Math.hypot(e.x - player.x, e.y - player.y) < 30);
      if (chest) {
        Object.keys(keys).forEach(k => { keys[k] = false; });
        openChest(chest);
      }
    }

    for (const e of getNearbyEntities(1)) {
      if ((e.kind === 'factory' || e.kind === 'trash') && !e.cleaned && Math.random() < dt * 8) {
        smokeParticles.push({
          x: e.x + (Math.random() - 0.5) * 16,
          y: e.y - 14,
          vx: 10 + (Math.random() - 0.5) * 20,
          vy: -30,
          life: 1.4,
          r: 7,
          color: e.kind === 'factory' ? '51,65,85' : '120,113,108'
        });
      }
    }

    for (let i = smokeParticles.length - 1; i >= 0; i--) {
      const p = smokeParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += 6 * dt;
      p.life -= dt;
      if (p.life <= 0) smokeParticles.splice(i, 1);
    }

    for (const w of wildlife) {
      w.timer -= dt;
      if (w.timer <= 0) {
        w.vx = (Math.random() - 0.5) * 45;
        w.vy = (Math.random() - 0.5) * 45;
        w.timer = 2;
      }
      w.x += w.vx * dt;
      w.y += w.vy * dt;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2 - player.x, canvas.height / 2 - player.y);
    const sustVal = parseInt(document.getElementById('sustText').textContent, 10) || 0;

    for (const c of getNearbyChunks(2)) {
      ctx.fillStyle = c.biome === 'beach'
        ? (sustVal > 60 ? '#d97706' : '#92400e')
        : c.biome === 'forest'
          ? (sustVal > 60 ? '#14532d' : '#1e3a2f')
          : (sustVal > 60 ? '#166534' : '#2d4a32');
      ctx.fillRect(c.cx * CHUNK_SIZE, c.cy * CHUNK_SIZE, CHUNK_SIZE + 1, CHUNK_SIZE + 1);
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.strokeRect(c.cx * CHUNK_SIZE, c.cy * CHUNK_SIZE, CHUNK_SIZE, CHUNK_SIZE);
    }

    ctx.textAlign = 'center';
    for (const e of getNearbyEntities(2)) {
      if (e.kind === 'decor') {
        ctx.fillStyle = e.biome === 'beach' ? '#78716c' : (sustVal > 50 ? '#22c55e' : '#3f6212');
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.biome === 'beach' ? e.size * 0.6 : e.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.kind === 'chest') {
        ctx.fillStyle = e.opened ? '#64748b' : '#f59e0b';
        ctx.fillRect(e.x - 16, e.y - 12, 32, 24);
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 2;
        ctx.strokeRect(e.x - 16, e.y - 12, 32, 24);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(e.opened ? 'READ NOTE' : '✨ CHEST [E]', e.x, e.y - 17);
      } else if (e.kind === 'factory') {
        ctx.fillStyle = e.cleaned ? '#0284c7' : '#334155';
        ctx.fillRect(e.x - 24, e.y - 20, 48, 36);
        ctx.fillStyle = e.cleaned ? '#38bdf8' : '#0f172a';
        ctx.fillRect(e.x + 8, e.y - 34, 11, 16);
        ctx.fillStyle = e.cleaned ? '#bae6fd' : '#fca5a5';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(e.cleaned ? '☀️ CLEAN POWER' : '🏭 FACTORY [E]', e.x, e.y - 40);
      } else if (e.kind === 'trash') {
        ctx.fillStyle = e.cleaned ? '#22c55e' : '#713f12';
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.cleaned ? 18 : 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = e.cleaned ? '#dcfce7' : '#fde047';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(e.cleaned ? '🌳 REFORESTED' : '🗑️ TRASH [E]', e.x, e.y - 23);
      } else if (e.kind === 'npc') {
        ctx.fillStyle = e.shirtColor;
        ctx.fillRect(e.x - 10, e.y - 6, 20, 20);
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(e.x, e.y - 13, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = e.educated ? '#86efac' : '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText((e.educated ? '✅ ' : '💬 ') + e.name + ' [E]', e.x, e.y - 26);
      }
    }

    for (const t of plantedTrees) {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(t.x - 3, t.y - 4, 6, 12);
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(t.x, t.y - 12, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const b of builtRenewables) {
      if (b.kind === 'solar') {
        ctx.fillStyle = '#0369a1';
        ctx.fillRect(b.x - 18, b.y - 12, 36, 22);
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(b.x - 18, b.y - 12, 36, 22);
        ctx.beginPath();
        ctx.moveTo(b.x, b.y - 12);
        ctx.lineTo(b.x, b.y + 10);
        ctx.moveTo(b.x - 18, b.y - 1);
        ctx.lineTo(b.x + 18, b.y - 1);
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y + 12);
        ctx.lineTo(b.x, b.y - 26);
        ctx.stroke();
        ctx.save();
        ctx.translate(b.x, b.y - 26);
        ctx.rotate(turbineAngle);
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.5;
        for (let k = 0; k < 3; k++) {
          ctx.rotate((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -18);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    ctx.font = '22px sans-serif';
    for (const w of wildlife) {
      if (Math.hypot(w.x - player.x, w.y - player.y) < 700) ctx.fillText(w.icon, w.x, w.y);
    }

    for (const p of smokeParticles) {
      ctx.fillStyle = 'rgba(' + p.color + ',' + Math.max(0, p.life * 0.45).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const bounce = Math.sin(player.bob) * 2.5;
    ctx.translate(player.x, player.y + bounce);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(player.facing === 1 ? -15 : 5, -8, 10, 16);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-11, -10, 22, 22);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-11, -10, 22, 22);
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(0, 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-8, -7, 16, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(player.facing === 1 ? -2 : -6, -6, 3, 4);
    ctx.fillRect(player.facing === 1 ? 3 : -1, -6, 3, 4);
    ctx.restore();

    const targets = getNearbyEntities(2).filter(e => unlockedFixes.size < FIX_NOTES.length
      ? (e.kind === 'chest' && !e.opened)
      : ((e.kind === 'factory' || e.kind === 'trash') && !e.cleaned));
    ctx.save();
    ctx.fillStyle = 'rgba(11,19,43,0.82)';
    ctx.beginPath();
    ctx.arc(932, 68, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5bc0be';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(unlockedFixes.size < FIX_NOTES.length ? 'CHEST RADAR' : 'CLEANUP RADAR', 932, 128);

    if (targets.length) {
      targets.sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y));
      ctx.translate(932, 68);
      ctx.rotate(Math.atan2(targets[0].y - player.y, targets[0].x - player.x));
      ctx.fillStyle = targets[0].kind === 'chest' ? '#fbbf24' : '#f87171';
      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.lineTo(10, -8);
      ctx.lineTo(10, 8);
      ctx.fill();
    } else {
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('ALL CLEAR!', 932, 72);
    }
    ctx.restore();

    requestAnimationFrame(loop);
  }

  getChunk(0, 0);
  updateHud();
  canvas.focus();
  requestAnimationFrame(loop);
});
