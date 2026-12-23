const $ = id => document.getElementById(id);

// ---- timer ----
let onBreak = false, timer = null, left, end;
const minutes = () => Math.max(1, +$(onBreak ? 'rest' : 'focus').value || 1);

function show() {
  const text = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
  $('time').textContent = text;
  document.title = text + (onBreak ? ' Break' : ' Focus');
  $('mode').textContent = onBreak ? 'Break' : 'Focus';
  $('clock').classList.toggle('break', onBreak);
}

function stop() {
  clearInterval(timer);
  timer = null;
  $('start').textContent = 'Start';
}

function reset() {
  stop();
  left = Math.round(minutes() * 60);
  show();
}

function tick() {
  // compare with the end time, because background tabs slow down intervals
  left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  if (left === 0) {
    onBreak = !onBreak;
    reset();
  } else {
    show();
  }
}

$('start').onclick = () => {
  if (timer) return stop();
  end = Date.now() + left * 1000;
  timer = setInterval(tick, 250);
  $('start').textContent = 'Pause';
};
$('reset').onclick = reset;
$('focus').onchange = $('rest').onchange = reset;

// ---- tasks ----
let tasks = [];
try { tasks = JSON.parse(localStorage.getItem('tasks')) || []; } catch (e) {}

function save() {
  try { localStorage.setItem('tasks', JSON.stringify(tasks)); } catch (e) {}
}

function draw() {
  $('list').replaceChildren(...tasks.map((t, i) => {
    const li = document.createElement('li');
    const box = document.createElement('input');
    const name = document.createElement('span');
    const del = document.createElement('button');
    box.type = 'checkbox';
    box.checked = t.done;
    box.onchange = () => { t.done = box.checked; save(); };
    name.textContent = t.name;
    del.textContent = 'Delete';
    del.onclick = () => { tasks.splice(i, 1); save(); draw(); };
    li.append(box, name, del);
    return li;
  }));
}

$('form').onsubmit = e => {
  e.preventDefault();
  const name = $('task').value.trim();
  if (!name) return;
  tasks.push({ name, done: false });
  $('task').value = '';
  save();
  draw();
};

reset();
draw();
