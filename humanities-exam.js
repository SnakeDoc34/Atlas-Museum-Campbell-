'use strict';

const humanitiesExam = (() => {
  const cards = new Map(humanitiesExamBank.map(card => [card.id, card]));
  const quotas = [
    ['Mixed-Up Files', 1], ['Night Riders', 1], ['Dawn Treader', 1],
    ['Silver Chair', 1], ['Midsummer', 1], ['Emma', 1], ['Timeline', 2],
    ['People and terms', 2], ['Capitals: state to capital', 2],
    ['Capitals: capital to state', 2], ['Map', 2], ['Romans 12', 1],
    ['Recitation', 1], ['Passage', 1], ['Writing', 1]
  ];
  const reviewIdeas = {
    Literature: 'Pick a character from a missed book. Find an event that shows what the character learned, then explain how the event proves it.',
    History: 'Make a three-date timeline and match the two Renaissance artists with their works.',
    Geography: 'Point to each missed state on the map, then practice any assigned capitals in both directions.',
    'Bible and memory work': 'Read Romans 12:1–10 and Jill’s assigned recitation. Match each idea you missed to a concrete example.',
    'Dictation and writing': 'Replay an assigned phrase, write it on paper, and check the punctuation and capitals. Use a specific event when writing about a book.'
  };

  function shuffle(values) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  const stateFor = card => ({
    'Capitals: state to capital': () => card.prompt.slice('What is the capital of '.length, -1),
    'Capitals: capital to state': () => card.options[0],
    Map: () => card.mapState
  }[card.group]?.());

  function deck() {
    const usedStates = new Set();
    const selected = quotas.flatMap(([group, count]) => {
      const pool = shuffle(humanitiesExamBank.filter(card => card.group === group && !usedStates.has(stateFor(card))));
      const picked = group === 'People and terms'
        ? [pool.find(card => card.id === 'hist-recant' || card.id === 'hist-worms'),
           pool.find(card => card.id !== 'hist-recant' && card.id !== 'hist-worms')]
        : pool.slice(0, count);
      for (const card of picked) if (card.topic === 'Geography') usedStates.add(stateFor(card));
      return picked;
    });
    return shuffle(selected).map(card => ({ card: card.id, order: shuffle(card.options.keys()) }));
  }

  function newAttempt() {
    return { id: crypto.randomUUID(), questions: deck(), answers: [] };
  }

  const progress = atlasMasteryProgress;
  const history = state => state.humanities || { active: null, completed: [] };
  const score = attempt => attempt.answers.filter(answer => answer.choice === 0).length;

  async function start() {
    return progress.update(state => {
      const data = state.humanities ||= history(state);
      if (data.active) return false;
      data.active = newAttempt();
    });
  }

  async function lockAnswer(attemptId, index, choice, ms) {
    return progress.update(state => {
      const data = history(state);
      const active = data.active;
      if (active?.id !== attemptId || active.answers.length !== index ||
          !active.questions[index]?.order.includes(choice)) return false;
      active.answers.push({ choice, ms, at: Date.now(), id: crypto.randomUUID() });
      if (active.answers.length === active.questions.length) {
        active.xp = progress.reward(score(active));
        data.completed.push(active);
        data.active = null;
      }
    });
  }

  async function syncAttempt(attemptId) {
    if (!window.recordFamilyAnswer) return;
    await progress.update(state => {
      const data = history(state);
      const attempt = data.active?.id === attemptId ? data.active : data.completed.find(item => item.id === attemptId);
      if (!attempt) return false;
      let changed = false;
      attempt.answers.forEach((answer, i) => {
        if (answer.reported || Date.now() - answer.at > 31 * 86400000) return;
        const card = cards.get(attempt.questions[i].card);
        const item = 'Exam ' + attempt.id.replaceAll('-', '').slice(0, 12) + ' · ' + promptLabel(card) + ' ⏐ ' + card.options[answer.choice];
        if (window.recordFamilyAnswer('Humanities Exam · ' + card.topic, item, answer.choice === 0, false, false,
            answer.ms, { id: answer.id, at: answer.at })) {
          answer.reported = true;
          changed = true;
        }
      });
      return changed;
    });
  }

  function promptLabel(card) {
    return card.mapState ? 'Map: locate ' + card.mapState : card.prompt;
  }

  const open = document.querySelector('#humanitiesExamOpen');
  const dialog = document.querySelector('#humanitiesExam');
  let renderVersion = 0;

  function el(parent, tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    parent.append(node);
    return node;
  }

  function button(parent, text, action, cls = 'exam-secondary') {
    const node = el(parent, 'button', text, cls);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function frame(title) {
    renderVersion++;
    dialog.replaceChildren();
    const header = el(dialog, 'header', '', 'exam-header');
    el(header, 'span', 'Atlas After Hours');
    button(header, 'Save & close', () => dialog.close());
    const heading = el(dialog, 'h2', title);
    heading.id = 'humanitiesExamTitle';
    heading.tabIndex = -1;
    dialog.scrollTop = 0;
    heading.focus({ preventScroll: true });
  }

  function map(parent, state) {
    const canvas = el(parent, 'canvas', '', 'exam-map');
    canvas.width = stateMap.width;
    canvas.height = stateMap.height;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Map of the contiguous United States with one state marked in gold.');
    const ctx = canvas.getContext('2d');
    const polygons = stateMap.states.find(([name]) => state === name)[1];
    const points = polygons.flat(2);
    const xs = points.map(([x]) => x), ys = points.map(([,y]) => y);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2;
    const shapes = stateMap.states.map(([name, parts]) => {
      const path = new Path2D();
      for (const rings of parts) for (const ring of rings) {
        ring.forEach(([px,py], i) => i ? path.lineTo(px,py) : path.moveTo(px,py));
        path.closePath();
      }
      return [name, path];
    });
    ctx.fillStyle = '#eef2ed';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const [name, path] of shapes) {
      ctx.fillStyle = name === state ? '#ffc95c' : '#b9cbc1';
      ctx.strokeStyle = name === state ? '#663609' : '#5f736c';
      ctx.lineWidth = name === state ? 2 : 1;
      ctx.fill(path, 'evenodd');
      ctx.stroke(path);
    }
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#693404';
    ctx.fill();
  }

  function showCard(parent, card) {
    el(parent, 'h3', card.prompt);
    if (card.mapState) map(parent, card.mapState);
    if (card.audio) {
      const audio = el(parent, 'audio');
      audio.controls = true;
      audio.preload = 'none';
      audio.src = './audio/' + card.audio;
      audio.setAttribute('aria-label', 'Play the assigned dictation phrase');
    }
  }

  function choices(parent, card, order, onChoose) {
    const list = el(parent, 'div', '', 'exam-options');
    const buttons = order.map(choice => {
      const option = button(list, card.options[choice], () => {
        buttons.forEach(other => other.setAttribute('aria-pressed', String(other === option)));
        onChoose(choice);
      }, 'exam-option');
      option.setAttribute('aria-pressed', 'false');
      return option;
    });
    return buttons;
  }

  function showQuestion(attempt) {
    const index = attempt.answers.length;
    const entry = attempt.questions[index];
    const card = cards.get(entry.card);
    frame('Question ' + (index + 1) + ' of 20');
    const version = renderVersion;
    const bar = el(dialog, 'progress');
    bar.max = 20;
    bar.value = index;
    bar.setAttribute('aria-label', 'Answers locked');
    el(dialog, 'p', card.topic, 'exam-topic');
    showCard(dialog, card);
    const since = performance.now();
    let selected;
    const options = choices(dialog, card, entry.order, choice => {
      selected = choice;
      submit.disabled = false;
    });
    const submit = button(dialog, index === 19 ? 'Lock answer & see results' : 'Lock answer', async () => {
      submit.disabled = true;
      options.forEach(option => option.disabled = true);
      const time = Math.max(1, Math.round(performance.now() - since));
      try {
        await lockAnswer(attempt.id, index, selected, time);
        if (dialog.open && renderVersion === version) showLatest();
        await syncAttempt(attempt.id);
      } catch {
        if (!dialog.open || renderVersion !== version) return;
        options.forEach(option => option.disabled = false);
        submit.disabled = false;
        if (!dialog.querySelector('[role="alert"]')) {
          el(dialog, 'p', 'Could not save this answer. Try locking it again.').setAttribute('role', 'alert');
        }
      }
    }, 'exam-primary');
    submit.disabled = true;
  }

  function describe(card, choice, target) {
    el(target, 'p', 'Your answer: ' + card.options[choice]);
    el(target, 'p', 'Correct answer: ' + card.options[0]);
    el(target, 'p', card.explanation);
  }

  function practice(items, index, attempt) {
    if (index === items.length) {
      frame('Missed concepts reviewed');
      el(dialog, 'p', 'Take a fresh exam when you’re ready to see what stuck.');
      button(dialog, 'Retake with new questions', begin, 'exam-primary');
      button(dialog, 'Back to exam results', () => results(attempt, history(progress.read())));
      return;
    }
    const original = items[index].card;
    const alternatives = humanitiesExamBank.filter(card =>
      card.group === original.group && card.id !== original.id &&
      (original.topic === 'Literature' || original.group === 'Romans 12' || original.group === 'Recitation'));
    const card = shuffle(alternatives)[0] || original;
    frame('Practice ' + (index + 1) + ' of ' + items.length);
    el(dialog, 'p', card.topic, 'exam-topic');
    showCard(dialog, card);
    const now = performance.now();
    let chosen;
    const options = choices(dialog, card, shuffle(card.options.keys()), choice => {
      chosen = choice;
      check.disabled = false;
    });
    const check = button(dialog, 'Check practice answer', () => {
      options.forEach(option => option.disabled = true);
      check.remove();
      window.recordFamilyAnswer?.('Humanities Practice · ' + card.topic, promptLabel(card),
        chosen === 0, false, false, performance.now() - now);
      const feedback = el(dialog, 'div', '', 'exam-detail');
      el(feedback, 'strong', chosen === 0 ? 'Correct' : 'Take another look');
      describe(card, chosen, feedback);
      button(dialog, index + 1 < items.length ? 'Next concept' : 'Finish practice',
        () => practice(items, index + 1, attempt), 'exam-primary').focus();
    }, 'exam-primary');
    check.disabled = true;
  }

  function results(attempt, data) {
    const correct = score(attempt);
    const best = Math.max(...data.completed.map(score));
    frame(correct === 20 ? 'Perfect score! The Archive is yours.' : 'Humanities exam results');
    const summary = el(dialog, 'div', '', correct === 20 ? 'exam-score exam-perfect' : 'exam-score');
    if (correct === 20) el(summary, 'div', '✦   ✧   ✦', 'exam-stars').setAttribute('aria-hidden', 'true');
    el(summary, 'strong', correct + '/20 · ' + correct * 5 + '%');
    el(summary, 'p', '+' + attempt.xp + ' XP earned · Personal best ' + best + '/20');
    el(summary, 'small', progress.total() + ' total Atlas Mastery XP');

    el(dialog, 'h3', 'Performance by topic');
    const breakdown = new Map(Object.keys(reviewIdeas).map(topic => [topic, { total: 0, correct: 0 }]));
    const misses = [];
    attempt.questions.forEach((entry, i) => {
      const card = cards.get(entry.card);
      const choice = attempt.answers[i].choice;
      const counts = breakdown.get(card.topic);
      counts.total++;
      if (choice === 0) counts.correct++;
      else misses.push({ card, choice });
    });
    const topics = el(dialog, 'ul', '', 'exam-breakdown');
    for (const [topic, count] of breakdown) el(topics, 'li', topic + ' · ' + count.correct + '/' + count.total);
    const actions = el(dialog, 'div', '', 'exam-actions');
    if (misses.length) button(actions, 'Practice missed concepts', () => practice(misses, 0, attempt), 'exam-primary');
    button(actions, 'Retake with new questions', begin, misses.length ? 'exam-secondary' : 'exam-primary');

    if (!misses.length) return;
    el(dialog, 'h3', 'What to study next');
    const priorities = [...breakdown].filter(([,count]) => count.correct < count.total)
      .sort(([,a], [,b]) => a.correct / a.total - b.correct / b.total);
    const advice = el(dialog, 'ul', '', 'exam-breakdown');
    for (const [topic] of priorities) {
      const item = el(advice, 'li');
      el(item, 'strong', topic);
      el(item, 'p', reviewIdeas[topic]);
    }
    el(dialog, 'h3', 'Missed questions');
    for (const { card, choice } of misses) {
      const detail = el(dialog, 'details', '', 'exam-detail');
      el(detail, 'summary', promptLabel(card));
      if (card.mapState) map(detail, card.mapState);
      describe(card, choice, detail);
    }
  }

  function showLatest() {
    const data = history(progress.read());
    if (data.active) return showQuestion(data.active);
    if (data.completed.length) return results(data.completed.at(-1), data);
    frame('Humanities Mastery Exam');
    el(dialog, 'p', 'Open the Archive by taking a 20-question exam on literature, history, geography, Bible and memory work, and dictation and writing.');
    el(dialog, 'p', 'Take your time. Each answer locks when you submit it. Review your answers and explanations at the end.');
    el(dialog, 'p', '20 correct earns 500 XP. 17–19 correct earns 100 XP.');
    button(dialog, 'Start the exam', begin, 'exam-primary');
  }

  async function begin(event) {
    const control = event.currentTarget;
    control.disabled = true;
    try {
      await start();
      if (dialog.open) showLatest();
    } catch {
      control.disabled = false;
      if (!dialog.querySelector('[role="alert"]')) {
        el(dialog, 'p', 'Could not start a saved exam on this device. Please try again.').setAttribute('role', 'alert');
      }
    }
  }

  open.addEventListener('click', () => {
    dialog.showModal();
    showLatest();
    const data = history(progress.read());
    const pending = [...data.completed];
    if (data.active) pending.push(data.active);
    for (const attempt of pending) void syncAttempt(attempt.id).catch(() => {});
  });

  function label() {
    const data = history(progress.read());
    document.querySelector('#humanitiesExamNote').textContent = data.active
      ? 'Resume · ' + data.active.answers.length + '/20 answered'
      : data.completed.length ? 'View results or try a fresh exam' : '20 questions · Up to 500 XP';
  }

  dialog.addEventListener('close', label);
  addEventListener('storage', label);
  label();
  return { deck, start, lockAnswer, score };
})();
