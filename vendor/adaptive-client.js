;(() => {
  'use strict';
  const API_BASE = 'https://mcnew-learning-backend-874241263219.us-east1.run.app';

  function shuffle(items) {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function shuffleQuestionOptions(q) {
    if (!q || !Array.isArray(q.options) || q.order_dependent) return q;
    return { ...q, options: shuffle(q.options) };
  }

  function createActiveTimer() {
    let activeMs = 0;
    let audioMs = 0;
    let running = true;
    let audioPlaying = false;
    let hidden = Boolean(document.hidden);
    let lastTick = Date.now();
    let interrupted = false;

    function flush() {
      const now = Date.now();
      const delta = Math.max(0, now - lastTick);
      lastTick = now;
      if (audioPlaying) audioMs += delta;
      else if (running && !hidden) activeMs += delta;
    }

    function onVis() {
      flush();
      hidden = Boolean(document.hidden);
      if (hidden) interrupted = true;
    }

    document.addEventListener('visibilitychange', onVis);
    return {
      setAudioPlaying(v) { flush(); audioPlaying = Boolean(v); },
      pause() { flush(); running = false; interrupted = true; },
      resume() { flush(); running = true; },
      snapshot() {
        flush();
        return { activeMs: Math.round(activeMs), audioMs: Math.round(audioMs), interrupted };
      },
      destroy() { document.removeEventListener('visibilitychange', onVis); },
    };
  }

  async function loadReleasePlan(game) {
    const code = localStorage.getItem(`study-sync-${game}`);
    if (!code) return { paired: false, plan: null, source: 'none' };
    const cacheKey = `study-plan-${game}`;
    let cached = null;
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) cached = JSON.parse(raw);
    } catch { cached = null; }

    try {
      const res = await fetch(`${API_BASE}/api/plan?game=${encodeURIComponent(game)}`, {
        method: 'GET',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        headers: { 'X-Study-Token': code },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error('plan fetch failed');
      const plan = await res.json();
      try { localStorage.setItem(cacheKey, JSON.stringify(plan)); } catch {}
      return { paired: true, plan, source: 'network' };
    } catch {
      return { paired: true, plan: cached, source: cached ? 'cache' : 'none' };
    }
  }

  class SessionQueue {
    constructor(questions) {
      this.allQuestions = questions;
      this.queue = shuffle(questions).map(shuffleQuestionOptions);
      this.seen = new Set();
    }
    get remaining() { return this.queue.length; }
    next() {
      const item = this.queue.shift();
      if (item) this.seen.add(item.question_id);
      return item;
    }
    answer(q, correct) {
      if (correct) return -1;
      const cid = q.concept_ids?.[0];
      const alt = cid
        ? this.allQuestions.find(
            (x) => x.question_id !== q.question_id && x.concept_ids?.includes(cid) && !this.seen.has(x.question_id),
          )
        : null;
      const item = shuffleQuestionOptions(alt || q);
      if (!this.queue.length) { this.queue.push(item); return 0; }
      const offset = 3 + Math.floor(Math.random() * 3);
      const idx = Math.min(offset, this.queue.length);
      this.queue.splice(idx, 0, item);
      return idx;
    }
  }

  function mountWeeklyPlanButton(game) {
    loadReleasePlan(game).then(({ paired, plan }) => {
      if (!paired || !plan?.release?.questions?.length) return;
      if (document.getElementById('weeklyPlanBtn')) return;

      const btn = document.createElement('button');
      btn.id = 'weeklyPlanBtn';
      btn.type = 'button';
      btn.textContent = `✦ Weekly Study Plan (${plan.release.questions.length} Qs)`;
      btn.style.cssText = 'display:block;margin:8px auto 12px;padding:12px 18px;min-height:44px;background:#12484a;color:#fff;font-weight:700;border:1px solid #adf9df;border-radius:12px;cursor:pointer';

      const dlg = document.createElement('dialog');
      dlg.style.cssText = 'margin:auto;width:min(94vw,560px);max-height:90dvh;overflow:auto;background:#fff9e9;color:#182b38;border:3px solid #12484a;border-radius:16px;padding:20px;font:17px/1.45 system-ui,sans-serif';
      document.body.append(dlg);

      let sq = null;
      let timer = null;
      let current = null;
      let firstAttemptSet = new Set();

      function renderQuestion() {
        timer?.destroy();
        current = sq?.next();
        dlg.innerHTML = '';
        const head = document.createElement('div');
        head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:12px';
        const title = document.createElement('strong');
        title.textContent = `WEEKLY STUDY PLAN · ${plan.release.term}`;
        const close = document.createElement('button');
        close.type = 'button';
        close.textContent = 'Close';
        close.style.cssText = 'min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid #12484a;background:#fff;color:#12484a;font-weight:700;cursor:pointer';
        close.onclick = () => { timer?.destroy(); dlg.close(); };
        head.append(title, close);
        dlg.append(head);

        if (!current) {
          const done = document.createElement('p');
          done.textContent = 'Weekly Study Plan complete! Great work.';
          dlg.append(done);
          return;
        }

        timer = createActiveTimer();
        const rem = document.createElement('p');
        rem.textContent = `${sq.remaining + 1} remaining`;
        rem.style.cssText = 'font-size:14px;color:#425b63;margin:0 0 8px';
        const stem = document.createElement('h3');
        stem.textContent = current.stem;
        stem.style.margin = '0 0 14px';
        dlg.append(rem, stem);

        const feedback = document.createElement('p');
        feedback.style.cssText = 'margin:12px 0;font-weight:600';

        current.options.forEach((opt) => {
          const ob = document.createElement('button');
          ob.type = 'button';
          ob.textContent = opt.text;
          ob.style.cssText = 'display:block;width:100%;text-align:left;min-height:44px;padding:12px 14px;margin:8px 0;border-radius:10px;border:1px solid #8ea3a8;background:#fff;color:#182b38;font:inherit;cursor:pointer';
          ob.onclick = () => {
            const snap = timer.snapshot();
            timer.destroy();
            const isFirst = !firstAttemptSet.has(current.question_id);
            firstAttemptSet.add(current.question_id);
            const ok = opt.id === current.answer_key;
            window.recordFamilyAnswer?.(
              current.concept_ids?.[0] || 'Weekly Plan',
              current.stem,
              ok,
              false,
              !isFirst,
              snap.activeMs,
              {
                questionId: current.question_id,
                conceptIds: current.concept_ids,
                releaseId: plan.release.release_id,
              },
            );
            sq.answer(current, ok);
            feedback.textContent = ok
              ? `✓ Correct! ${current.explanation}`
              : `Not quite. ${current.explanation}`;
            feedback.style.color = ok ? '#12484a' : '#8b1e1e';
            dlg.querySelectorAll('button[data-opt]').forEach((b) => { b.disabled = true; });
            const nextBtn = document.createElement('button');
            nextBtn.type = 'button';
            nextBtn.textContent = 'Next →';
            nextBtn.style.cssText = 'min-height:44px;padding:10px 18px;border-radius:10px;border:0;background:#12484a;color:#fff;font-weight:700;cursor:pointer';
            nextBtn.onclick = renderQuestion;
            dlg.append(feedback, nextBtn);
          };
          ob.setAttribute('data-opt', '1');
          dlg.append(ob);
        });
      }

      btn.onclick = () => {
        firstAttemptSet = new Set();
        sq = new SessionQueue(plan.release.questions);
        renderQuestion();
        dlg.showModal();
      };

      const anchor = document.querySelector('.exam-menu') || document.querySelector('header') || document.body;
      anchor.insertAdjacentElement('afterend', btn);
    });
  }

  window.adaptiveLearning = {
    shuffle,
    shuffleQuestionOptions,
    createActiveTimer,
    loadReleasePlan,
    SessionQueue,
    mountWeeklyPlanButton,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      const game = location.pathname.includes('/patisserie') ? 'bakery' : 'museum';
      mountWeeklyPlanButton(game);
    }, { once: true });
  } else {
    const game = location.pathname.includes('/patisserie') ? 'bakery' : 'museum';
    mountWeeklyPlanButton(game);
  }
})();
