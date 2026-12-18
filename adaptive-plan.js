;(() => {
  if (typeof window === 'undefined') return;
  const API_BASE = 'https://mcnew-learning-backend-874241263219.us-east1.run.app';
  const GAME = 'museum';
  const TOKEN_KEY = 'study-sync-' + GAME;
  const CACHE_KEY = 'study-plan-' + GAME;

  function shuffle(items) {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function prepQuestion(q) {
    if (!q || !Array.isArray(q.options) || q.order_dependent) return q;
    return { ...q, options: shuffle(q.options) };
  }

  function formatUnlockCountdown(nextUnlockAt) {
    if (!nextUnlockAt) return 'Locked (2-week cycle)';
    const diffMs = new Date(nextUnlockAt).getTime() - Date.now();
    if (diffMs <= 0) return 'Ready now';
    const days = Math.ceil(diffMs / (24 * 60 * 60 * 1000));
    return `Unlocks in ${days} day${days === 1 ? '' : 's'}`;
  }

  function init() {
    const code = localStorage.getItem(TOKEN_KEY);
    if (!code) return;

    const host = document.querySelector('.exam-menu') || document.querySelector('main');
    if (!host) return;

    const bar = document.createElement('div');
    bar.id = 'adaptiveTwoButtons';
    bar.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;width:100%;margin-top:8px;';

    const freshBtn = document.createElement('button');
    freshBtn.type = 'button';
    freshBtn.style.cssText = 'min-height:48px;padding:12px 16px;border-radius:14px;border:2px solid #3c9d7a;background:#11362e;color:#e8fff6;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:2px;';

    const cumBtn = document.createElement('button');
    cumBtn.type = 'button';
    cumBtn.style.cssText = 'min-height:48px;padding:12px 16px;border-radius:14px;border:2px solid #d4a64a;background:#261f0e;color:#fff7e0;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:2px;';

    const dialog = document.createElement('dialog');
    dialog.id = 'adaptivePlanDialog';
    dialog.style.cssText = 'margin:auto;width:min(94vw,560px);max-height:90dvh;overflow:auto;background:#101b27;color:#f3f7fb;border:2px solid #d4a64a;border-radius:18px;padding:20px;font-size:17px;line-height:1.45;';

    bar.append(freshBtn, cumBtn);
    host.append(bar);
    document.body.append(dialog);

    let planData = null;

    function renderButtons(data) {
      planData = data;
      const relCount = data?.release?.questions?.length || 0;
      const relTerm = data?.release?.term || 'Current';
      freshBtn.disabled = relCount === 0;
      freshBtn.style.opacity = relCount ? '1' : '0.55';
      freshBtn.innerHTML = `<strong style="font-size:15px;">✦ Fresh Material</strong><small style="opacity:.85;">${relCount ? `${relCount} questions · ${relTerm}` : 'No active release yet'}</small>`;

      const cum = data?.cumulativeExam;
      const unlocked = Boolean(cum?.unlocked && cum?.questions?.length);
      cumBtn.disabled = !unlocked;
      cumBtn.style.opacity = unlocked ? '1' : '0.6';
      const sub = !cum
        ? 'Every 2 weeks · Up to 400 XP'
        : unlocked
          ? `${cum.questions.length} questions · 400/300/200 XP${cum.xpAwarded ? ` (Earned ${cum.xpAwarded} XP)` : ''}`
          : `${formatUnlockCountdown(cum.nextUnlockAt)} · Up to 400 XP`;
      cumBtn.innerHTML = `<strong style="font-size:15px;">★ Cumulative Review Exam</strong><small style="opacity:.85;">${sub}</small>`;
    }

    function openSession(mode) {
      const isCum = mode === 'cumulative';
      const sourceQuestions = isCum ? planData?.cumulativeExam?.questions : planData?.release?.questions;
      if (!sourceQuestions?.length) return;

      let queue = shuffle(sourceQuestions).map(prepQuestion);
      const seen = new Set();
      const firstTryCorrect = new Set();
      let feedback = null;
      let startedAt = Date.now();
      let examResult = null;
      let submittingExam = false;

      async function finishCumulativeExam() {
        if (submittingExam || examResult) return;
        submittingExam = true;
        renderModal();
        try {
          const r = await fetch(`${API_BASE}/api/plan/cumulative-complete`, {
            method: 'POST',
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            headers: {
              'Content-Type': 'application/json',
              'X-Study-Token': code,
            },
            body: JSON.stringify({
              game: GAME,
              cycleId: planData.cumulativeExam.cycleId,
              questionIds: sourceQuestions.map((q) => q.question_id),
              correctCount: firstTryCorrect.size,
              totalCount: sourceQuestions.length,
            }),
          });
          examResult = await r.json().catch(() => ({ ok: false }));
          if (examResult?.ok && planData?.cumulativeExam) {
            planData.cumulativeExam.xpAwarded = Math.max(
              planData.cumulativeExam.xpAwarded || 0,
              examResult.totalCycleXp || 0,
            );
            renderButtons(planData);
          }
        } catch {
          examResult = { ok: false, error: 'Saved locally; sync failed.' };
        } finally {
          submittingExam = false;
          renderModal();
        }
      }

      function renderModal() {
        dialog.innerHTML = '';
        const header = document.createElement('div');
        header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;';
        const title = document.createElement('strong');
        title.textContent = isCum ? '★ CUMULATIVE REVIEW EXAM' : '✦ FRESH MATERIAL';
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.textContent = 'Close';
        closeBtn.style.cssText = 'min-height:44px;min-width:44px;padding:8px 14px;border-radius:10px;background:#1e3044;color:#fff;border:1px solid #4d6782;cursor:pointer;';
        closeBtn.onclick = () => dialog.close();
        header.append(title, closeBtn);
        dialog.append(header);

        const current = queue[0];
        if (!current) {
          if (isCum) {
            const pct = Math.round((firstTryCorrect.size / sourceQuestions.length) * 100);
            const p = document.createElement('p');
            p.textContent = `Cumulative Review Exam complete! Score: ${firstTryCorrect.size}/${sourceQuestions.length} (${pct}%).`;
            const xpLine = document.createElement('p');
            xpLine.style.cssText = 'font-weight:700;color:#ffd36c;';
            if (submittingExam) xpLine.textContent = 'Recording XP reward…';
            else if (examResult?.ok) {
              xpLine.textContent = examResult.deltaXp > 0
                ? `+${examResult.deltaXp} XP awarded! (Cycle total: ${examResult.totalCycleXp} XP)`
                : `Cycle XP: ${examResult.totalCycleXp || 0} XP (400 XP @ 100%, 300 XP @ 90%, 200 XP @ 85%)`;
            } else {
              xpLine.textContent = examResult?.error || '400 XP @ 100% · 300 XP @ 90% · 200 XP @ 85%';
            }
            dialog.append(p, xpLine);
          } else {
            const p = document.createElement('p');
            p.textContent = 'Fresh Material session complete! Great detective work.';
            dialog.append(p);
          }
          return;
        }

        const rem = document.createElement('p');
        rem.style.cssText = 'font-size:13px;opacity:.75;margin:0 0 8px;';
        rem.textContent = `${queue.length} remaining${isCum ? ' · 400 XP @ 100% · 300 XP @ 90% · 200 XP @ 85%' : ''}`;

        const stem = document.createElement('h3');
        stem.style.cssText = 'margin:0 0 12px;font-size:19px;';
        stem.textContent = current.stem;

        const opts = document.createElement('div');
        opts.style.cssText = 'display:grid;gap:10px;';
        for (const opt of current.options || []) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.disabled = Boolean(feedback);
          btn.textContent = opt.text;
          btn.style.cssText = 'min-height:48px;padding:12px 14px;text-align:left;border-radius:12px;background:#182738;color:#fff;border:1px solid #3c546e;cursor:pointer;';
          btn.onclick = () => {
            if (feedback) return;
            const ms = Math.max(100, Date.now() - startedAt);
            const isFirst = !seen.has(current.question_id);
            const ok = opt.id === current.answer_key;
            if (isFirst && ok) firstTryCorrect.add(current.question_id);
            window.recordFamilyAnswer?.(
              current.concept_ids?.[0] || (isCum ? 'Cumulative Exam' : 'Fresh Material'),
              current.stem,
              ok,
              false,
              !isFirst,
              ms,
              {
                questionId: current.question_id,
                conceptIds: current.concept_ids,
                releaseId: isCum ? planData.cumulativeExam.cycleId : planData.release.release_id,
              },
            );
            feedback = { ok, text: current.explanation || '' };
            renderModal();
          };
          opts.append(btn);
        }

        dialog.append(rem, stem, opts);

        if (feedback) {
          const fb = document.createElement('div');
          fb.style.cssText = 'margin-top:14px;padding:12px;border-radius:12px;background:#162535;border:1px solid #486480;';
          const fp = document.createElement('p');
          fp.style.cssText = `margin:0 0 10px;font-weight:700;color:${feedback.ok ? '#7df0b8' : '#ffd277'};`;
          fp.textContent = `${feedback.ok ? '✓ Correct!' : isCum ? '✗ Incorrect.' : 'Let’s review this again soon.'} ${feedback.text}`;
          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.textContent = 'Next →';
          nextBtn.style.cssText = 'min-height:44px;width:100%;border-radius:10px;background:#d4a64a;color:#111;font-weight:800;border:none;cursor:pointer;';
          nextBtn.onclick = () => {
            seen.add(current.question_id);
            const rest = queue.slice(1);
            if (!isCum && !feedback.ok) {
              const offset = 3 + Math.floor(Math.random() * 3);
              const idx = Math.min(offset, rest.length);
              rest.splice(idx, 0, prepQuestion(current));
            }
            queue = rest;
            feedback = null;
            startedAt = Date.now();
            if (isCum && queue.length === 0) {
              finishCumulativeExam();
            } else {
              renderModal();
            }
          };
          fb.append(fp, nextBtn);
          dialog.append(fb);
        }
      }

      renderModal();
      dialog.showModal();
    }

    freshBtn.onclick = () => openSession('fresh');
    cumBtn.onclick = () => openSession('cumulative');

    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (cached?.release || cached?.cumulativeExam) renderButtons(cached);
    } catch {}

    fetch(`${API_BASE}/api/plan?game=${GAME}`, {
      method: 'GET',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      headers: { 'X-Study-Token': code },
      signal: AbortSignal.timeout(8000),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch {}
        renderButtons(data);
      })
      .catch(() => {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
