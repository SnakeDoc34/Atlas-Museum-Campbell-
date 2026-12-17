'use strict';

const atlasMasteryProgress = (() => {
  const key = 'atlas-mastery-dec16-v1';

  function read() {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  }

  function update(change) {
    const save = () => {
      const current = read();
      if (change(current) === false) return false;
      localStorage.setItem(key, JSON.stringify(current));
      return true;
    };
    return navigator.locks?.request ? navigator.locks.request(key, save) : Promise.resolve().then(save);
  }

  function reward(correct) {
    return correct === 20 ? 500 : correct >= 17 ? 100 : 0;
  }

  function total(current = read()) {
    return (current.xp || 0) + (current.humanities?.completed || []).reduce((xp, attempt) => xp + attempt.xp, 0);
  }

  return { read, update, reward, total };
})();
