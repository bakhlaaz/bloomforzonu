/* BloomForZOnu - shared JS */

(function(){
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  // ---------- Floating Petals (generic) ----------
  function mulberry32(seed){
    return function(){
      let t = seed += 0x6D2B79F5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
  }

  function spawnPetal(i, layer, seedBase){
    const rng = mulberry32(seedBase + i*1337);
    const el = document.createElement('div');
    el.className = 'petals';

    const left = Math.floor(rng()*100);
    const delay = rng()*1000;
    const duration = 2400 + rng()*2400;
    const w = 14 + rng()*10;
    const h = 9 + rng()*8;
    const hue = 320 + rng()*90;

    el.style.left = left + '%';
    el.style.top = '-6vh';
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.background = `linear-gradient(135deg, hsla(${hue}, 100%, 85%, .95), hsla(${(hue+90)%360}, 100%, 78%, .95))`;
    el.style.animationDuration = duration + 'ms';
    el.style.animationDelay = delay + 'ms';

    layer.appendChild(el);

    el.addEventListener('animationend', () => {
      el.remove();
    });
  }

  function startPetals(){
    const layer = $('#petals-layer');
    if(!layer) return;
    const count = Math.min(16, Math.max(10, Math.floor(window.innerWidth/70)));
    const seedBase = (new Date().getFullYear()*10000) ^ (new Date().getMonth()*100) ^ new Date().getDate();
    for(let i=0;i<count;i++){
      spawnPetal(i, layer, seedBase);
    }
  }

  // ---------- Confetti (birthday) ----------
  function startConfetti(){
    const layer = $('#confetti-layer');
    if(!layer) return;

    const colors = ['#4fd4ff','#8fd7ff','#2fbf71','#98f0a8','#ffd1e8','#ffb7dc'];

    // Burst
    for(let i=0;i<160;i++){
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.left = (10 + Math.random()*80) + '%';
      c.style.top = '0%';
      c.style.background = colors[Math.floor(Math.random()*colors.length)];

      const dx = (-120 + Math.random()*240).toFixed(0) + 'px';
      c.style.setProperty('--dx', dx);

      c.style.animationDelay = (Math.random()*260) + 'ms';
      c.style.transform = `translate3d(0,-20px,0) rotate(${Math.random()*360}deg)`;
      c.style.width = (6 + Math.random()*8) + 'px';
      c.style.height = (10 + Math.random()*16) + 'px';

      layer.appendChild(c);
      c.addEventListener('animationend', () => c.remove());
    }
  }

  // ---------- Birthday countdown (auto updates) ----------
  function startBirthdayCountdown(){
    const el = $('#birthday-countdown');
    if(!el) return;

    const targetMonth = 9; // October is 9 (0-based)
    const targetDay = 30;

    function tick(){
      const now = new Date();
      const year = now.getFullYear();
      let target = new Date(year, targetMonth, targetDay, 0,0,0,0);

      // If already passed this year, use next year
      if(now >= target){
        target = new Date(year+1, targetMonth, targetDay, 0,0,0,0);
      }

      const diff = target - now;
      const totalSeconds = Math.max(0, Math.floor(diff/1000));

      const days = Math.floor(totalSeconds / (3600*24));
      const hours = Math.floor((totalSeconds % (3600*24)) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      el.innerHTML = `
        <span><strong>${days}</strong> days</span>
        <span><strong>${String(hours).padStart(2,'0')}</strong> hrs</span>
        <span><strong>${String(minutes).padStart(2,'0')}</strong> mins</span>
        <span><strong>${String(seconds).padStart(2,'0')}</strong> secs</span>
      `;
    }

    tick();
    setInterval(tick, 1000);
  }








  // ---------- Init ----------
  document.addEventListener('DOMContentLoaded', () => {
    startPetals();
    startBirthdayCountdown();

    // Autoplay (music starts) must be triggered by the first user interaction.
    // No visible music UI is required.
    const audio = $('#bgMusic');
    if(audio){
      let started = false;

      // Make sure we set a proper src before play().
      // (If #bgMusic exists only on index.html, this will simply do nothing on other pages.)
      if(!audio.currentSrc){
        const rel = audio.getAttribute('src') || audio.querySelector('source')?.getAttribute('src');
        if(rel){
          audio.src = new URL(rel, window.location.href).toString();
        }
      }

      const tryStart = async () => {
        if(started) return;
        started = true;
        try{
          try{ audio.currentTime = 0; }catch(e){}
          await audio.play();
        } catch(e){
          started = false;
        }
      };

      // Start on the FIRST tap/click anywhere (not via any music button).
      const onceStart = async () => {
        document.removeEventListener('click', onceStart);
        document.removeEventListener('touchstart', onceStart);
        await tryStart();
      };

      document.addEventListener('click', onceStart, { passive: true });
      document.addEventListener('touchstart', onceStart, { passive: true });
    }


    // Birthday confetti trigger (only on birthday page)

    const confettiMarker = $('#birthday-confetti');


    if(confettiMarker){
      // small delay so animations feel smooth
      setTimeout(() => startConfetti(), 600);
      setInterval(() => {
        // occasional bursts
        if(document.visibilityState === 'visible') startConfetti();
      }, 14000);
    }
  });
})();

