// 供未来需要身份的业务显式导入；不在课件启动时加载。
const mountRoot = new URL('../', import.meta.url);
let identity = null;
let generation = 0;
let controller = null;
let lastSnapshot;

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])]));
  }
  return value;
}

export function requestLogin() {
  // 仅从用户主动点击或需要身份的操作调用，一次调用派发一次事件。
  if (window.frameElement) {
    window.frameElement.dispatchEvent(new CustomEvent('rdfz:lesson-identity'));
  }
}

export function getIdentity() {
  return identity;
}

export async function readIdentity() {
  const current = ++generation;
  controller?.abort();
  const pending = new AbortController();
  controller = pending;
  identity = null;
  try {
    const response = await fetch(new URL('_identity', mountRoot), {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      signal: pending.signal
    });
    if (!response.ok) throw new Error('身份读取失败');
    const value = await response.json();
    if (current !== generation) return null;
    identity = value;
    return identity;
  } catch (error) {
    if (current !== generation || pending.signal.aborted) return null;
    throw error;
  } finally {
    if (controller === pending) controller = null;
  }
}

// 先注册监听，再由业务显式读取初始身份。
window.addEventListener('message', event => {
  if (event.source !== window.parent || event.origin !== location.origin) return;
  const message = event.data;
  if (!message || message.type !== 'rdfz:lesson-identity-changed') return;
  if (!Object.prototype.hasOwnProperty.call(message, 'student')) return;
  const snapshot = JSON.stringify(stable(message.student));
  if (snapshot === lastSnapshot) return;
  lastSnapshot = snapshot;
  ++generation;
  controller?.abort();
  identity = null;
  window.dispatchEvent(new CustomEvent('rdfz:lesson-session-invalidated'));
  void readIdentity().catch(() => {});
});
