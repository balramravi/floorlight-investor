{
  const screen = document.querySelector('.screen'), mat = document.querySelector('.mat'), seg = [...document.querySelectorAll('.seg button')];
  let W = 1440, H = 900, frame = null;
  const fit = () => { const cs = getComputedStyle(mat), room = mat.clientWidth - parseFloat(cs.paddingLeft) * 2 - 20, k = Math.min(1, room / W, 760 / H);
    screen.style.width = W * k + 'px'; screen.style.height = H * k + 'px'; if (frame) { frame.width = W; frame.height = H; frame.style.transform = `scale(${k})`; } };
  seg.forEach(b => b.onclick = () => { seg.forEach(x => x.setAttribute('aria-pressed', x === b)); W = +b.dataset.w; H = +b.dataset.h; fit(); });
  document.getElementById('start').onclick = () => { frame = document.createElement('iframe'); frame.src = 'demo.html'; frame.title = 'Floorlight live demo'; screen.replaceChildren(frame); fit(); };
  addEventListener('resize', fit); fit();
  const F = [['building', 'Building', 'Which floor needs me first?', 'Two casino floors stacked in 3D, each with its alerts and how busy it is'], ['slots', 'Slots', 'Which machine needs someone now?', 'Machine S-058 with a jackpot waiting to be paid by hand'], ['tables', 'Tables', 'Which games are short of chips or guests?', 'A blackjack table asking for more chips'], ['cash', 'Tickets and cash', 'Where is this ticket, and has it been paid?', 'A ticket moving from a slot machine to a kiosk'], ['guests', 'Guests', 'How is this person’s evening going?', 'One guest’s route between six stops']];
  const tabs = document.querySelector('.tabs'), shot = document.getElementById('shot');
  const show = i => { const [k, , , alt] = F[i]; tabs.innerHTML = F.map((f, j) => `<button role="tab" aria-selected="${j === i}" aria-controls="shot"><b>${f[1]}</b>${f[2]}</button>`).join('');
    [...tabs.children].forEach((b, j) => b.onclick = () => { show(j); tabs.children[j].focus(); }); shot.innerHTML = `<a href="demo.html${k === 'building' ? '' : '#' + (k === 'guests' ? 'players' : k)}" aria-label="Open ${F[i][1]} in the demo"><img src="images/ui-${k}.jpg" width="1280" height="800" alt="${alt}"></a>`; };
  show(0);
}
