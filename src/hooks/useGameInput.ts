import { useEffect } from 'react';
import { triggerWaveEmote } from '../game/GameManager';
import { input, isTouchDevice, resetInput } from '../game/input';
import { useGameStore } from '../store/gameStore';

let intentionalUnlock = false;
let lastAutoPause = 0;

export function requestLock() {
  if (isTouchDevice()) return;
  const canvas = document.querySelector('#game-canvas canvas') as HTMLCanvasElement | null;
  if (!canvas || document.pointerLockElement === canvas) return;
  try {
    const p = canvas.requestPointerLock() as unknown as Promise<void> | undefined;
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch {
    /* ignore transient lock throttle */
  }
}

export function releaseLock() {
  if (document.pointerLockElement) {
    intentionalUnlock = true;
    document.exitPointerLock();
  }
}

export function useGameInput() {
  useEffect(() => {
    const store = useGameStore;

    const setKey = (code: string, down: boolean) => {
      switch (code) {
        case 'KeyW':
        case 'ArrowUp':
          input.forward = down;
          return true;
        case 'KeyS':
        case 'ArrowDown':
          input.backward = down;
          return true;
        case 'KeyA':
        case 'ArrowLeft':
          input.left = down;
          return true;
        case 'KeyD':
        case 'ArrowRight':
          input.right = down;
          return true;
        case 'ShiftLeft':
        case 'ShiftRight':
          input.sprint = down;
          return true;
      }
      return false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const st = store.getState();
      if (e.code === 'Escape') {
        if (performance.now() - lastAutoPause < 400) return;
        if (st.dialogue) {
          st.setDialogue(null);
          requestLock();
        } else if (st.sign) {
          st.setSign(null);
          requestLock();
        } else if (st.paused) {
          st.setPaused(false);
          requestLock();
        } else {
          st.setPaused(true);
          releaseLock();
        }
        return;
      }
      if (st.dialogue) {
        if ((e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
          e.preventDefault();
          st.advanceDialogue();
          if (!store.getState().dialogue) requestLock();
        }
        return;
      }
      if (st.sign) {
        if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') {
          st.setSign(null);
          requestLock();
        }
        return;
      }
      if (e.code === 'KeyM' && !e.repeat) {
        if (st.paused && st.pauseView === 'map') {
          st.setPaused(false);
          requestLock();
        } else {
          st.openMapDirect();
          releaseLock();
        }
        return;
      }
      if (st.paused) return;
      if (setKey(e.code, true)) e.preventDefault();
      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) input.jumpQueued = true;
      }
      if (e.code === 'KeyE' && !e.repeat) input.interactQueued = true;
      if (e.code === 'KeyV' && !e.repeat) st.toggleCameraMode();
      if (e.code === 'F3' && !e.repeat) {
        e.preventDefault();
        st.toggleAlignmentDebug();
      }
      if (e.code === 'KeyT' && !e.repeat) {
        st.toggleTopDownCamera();
        if (store.getState().inspectMode !== 'play') releaseLock();
      }
      if (e.code === 'KeyB' && !e.repeat) {
        if (st.inspectMode === 'building') {
          st.setInspectMode('play');
        } else {
          st.setInspectMode('building', st.currentZoneId ?? st.inspectBuildingId ?? 'university-building');
          releaseLock();
        }
      }
      if ((e.code === 'KeyH' || e.code === 'Digit1') && !e.repeat) triggerWaveEmote();
      if (e.code === 'KeyF' && !e.repeat) st.setSettings({ showFps: !st.settings.showFps });
    };

    const onKeyUp = (e: KeyboardEvent) => {
      setKey(e.code, false);
    };

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.tagName !== 'CANVAS') return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onMouseUp = () => {
      dragging = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement) {
        input.lookDX += Math.max(-150, Math.min(150, e.movementX));
        input.lookDY += Math.max(-150, Math.min(150, e.movementY));
      } else if (dragging) {
        const st = store.getState();
        if (!st.paused && !st.sign && !st.dialogue && st.screen === 'playing') {
          input.lookDX += Math.max(-150, Math.min(150, (e.clientX - lastX) * 1.4));
          input.lookDY += Math.max(-150, Math.min(150, (e.clientY - lastY) * 1.4));
        }
        lastX = e.clientX;
        lastY = e.clientY;
      }
    };

    const onWheel = (e: WheelEvent) => {
      const st = store.getState();
      if (st.paused || st.screen !== 'playing') return;
      input.zoomDelta += e.deltaY;
    };

    const onLockChange = () => {
      const st = store.getState();
      if (!document.pointerLockElement) {
        if (!intentionalUnlock && st.screen === 'playing' && !st.paused && !st.sign && !st.dialogue && st.inspectMode === 'play') {
          st.setPaused(true);
          lastAutoPause = performance.now();
        }
        intentionalUnlock = false;
        resetInput();
      }
    };

    const onBlur = () => resetInput();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('blur', onBlur);
    document.addEventListener('pointerlockchange', onLockChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('pointerlockchange', onLockChange);
      resetInput();
    };
  }, []);
}
