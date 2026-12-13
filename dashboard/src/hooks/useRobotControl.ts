import { useState, useEffect, useRef, useCallback } from 'react';
import { MovementDirection, MotionCommand, OperatingMode } from '../types/robot';
import { getESP32Client } from '../services/esp32Client';
import { SPEED_LIMITS } from '../config/constants';

export type ControlInputMode = 'HOLD' | 'LATCH';

interface RobotControlOptions {
  operatingMode: OperatingMode;
  onEmergencyStop?: () => void;
}

export function useRobotControl({ operatingMode, onEmergencyStop }: RobotControlOptions) {
  const client = getESP32Client();

  const [activeDirection, setActiveDirection] = useState<MovementDirection>('STOP');
  const [inputMode, setInputMode] = useState<ControlInputMode>('HOLD');
  const [baseSpeed, setBaseSpeed] = useState<number>(SPEED_LIMITS.DEFAULT_SPEED);
  const [leftSpeed, setLeftSpeed] = useState<number>(SPEED_LIMITS.DEFAULT_SPEED);
  const [rightSpeed, setRightSpeed] = useState<number>(SPEED_LIMITS.DEFAULT_SPEED);
  const [isSynchronized, setIsSynchronized] = useState<boolean>(true);
  const [leftEnabled, setLeftEnabled] = useState<boolean>(true);
  const [rightEnabled, setRightEnabled] = useState<boolean>(true);
  const [isEmergencyStopped, setIsEmergencyStopped] = useState<boolean>(false);
  const [lastCommand, setLastCommand] = useState<{ leftPwm: number; rightPwm: number; direction: MovementDirection }>({
    leftPwm: 0,
    rightPwm: 0,
    direction: 'STOP',
  });

  // Keyboard active tracking for HUD visualizer
  const [activeKeys, setActiveKeys] = useState<{ [key: string]: boolean }>({});

  const activeDirectionRef = useRef<MovementDirection>('STOP');
  activeDirectionRef.current = activeDirection;

  const heartbeatTimerRef = useRef<any>(null);

  // Compute Left and Right PWMs from direction and speed
  const computePwms = useCallback((dir: MovementDirection, lPct: number, rPct: number) => {
    if (dir === 'STOP' || (!leftEnabled && !rightEnabled)) {
      return { left: 0, right: 0 };
    }

    const normL = (leftEnabled ? lPct : 0) / 100.0;
    const normR = (rightEnabled ? rPct : 0) / 100.0;

    switch (dir) {
      case 'FORWARD':
        return { left: normL, right: normR };
      case 'REVERSE':
        return { left: -normL, right: -normR };
      case 'LEFT':
        // Pivot turn Left: left motor reverse/slow, right motor forward
        return { left: -normL * 0.45, right: normR * 0.85 };
      case 'RIGHT':
        // Pivot turn Right: left motor forward, right motor reverse/slow
        return { left: normL * 0.85, right: -normR * 0.45 };
      default:
        return { left: 0, right: 0 };
    }
  }, [leftEnabled, rightEnabled]);

  // Transmit command
  const sendActiveCommand = useCallback((direction: MovementDirection, emergency: boolean = false) => {
    if (emergency) {
      client.sendCommand({
        direction: 'STOP',
        speed: 0,
        leftPwm: 0,
        rightPwm: 0,
        timestamp: Date.now(),
        emergencyStop: true,
      });
      setLastCommand({ leftPwm: 0, rightPwm: 0, direction: 'STOP' });
      return;
    }

    const { left, right } = computePwms(direction, leftSpeed, rightSpeed);

    const cmd: MotionCommand = {
      direction,
      speed: baseSpeed,
      leftPwm: left,
      rightPwm: right,
      timestamp: Date.now(),
      emergencyStop: false,
    };

    client.sendCommand(cmd);
    setLastCommand({ leftPwm: left, rightPwm: right, direction });
  }, [client, computePwms, baseSpeed, leftSpeed, rightSpeed]);

  // Always keep ref pointing to latest sendActiveCommand so interval uses current sliders
  const sendActiveCommandRef = useRef(sendActiveCommand);
  sendActiveCommandRef.current = sendActiveCommand;

  // Handle directional press start (Mouse/Touch/Key down)
  const startMovement = useCallback((dir: MovementDirection) => {
    if (isEmergencyStopped) return;
    setActiveDirection(dir);
    activeDirectionRef.current = dir;
    sendActiveCommandRef.current(dir);

    // Continuous heartbeat transmit loop (50ms interval) while active
    if (heartbeatTimerRef.current) clearInterval(heartbeatTimerRef.current);
    heartbeatTimerRef.current = setInterval(() => {
      if (activeDirectionRef.current !== 'STOP') {
        sendActiveCommandRef.current(activeDirectionRef.current);
      }
    }, 50);
  }, [isEmergencyStopped]);

  // Handle directional release (Mouse/Touch/Key up)
  const stopMovement = useCallback(() => {
    setActiveDirection('STOP');
    activeDirectionRef.current = 'STOP';
    if (heartbeatTimerRef.current) {
      clearInterval(heartbeatTimerRef.current);
      heartbeatTimerRef.current = null;
    }
    sendActiveCommandRef.current('STOP');
  }, []);

  // Emergency Stop Trigger
  const triggerEmergencyStop = useCallback(() => {
    setIsEmergencyStopped(true);
    setActiveDirection('STOP');
    activeDirectionRef.current = 'STOP';
    if (heartbeatTimerRef.current) {
      clearInterval(heartbeatTimerRef.current);
      heartbeatTimerRef.current = null;
    }
    sendActiveCommandRef.current('STOP', true);
    if (onEmergencyStop) onEmergencyStop();
  }, [onEmergencyStop]);

  // Reset Emergency Stop
  const clearEmergencyStop = useCallback(() => {
    setIsEmergencyStopped(false);
    sendActiveCommandRef.current('STOP');
  }, []);

  // Synchronized speed changes
  const handleBaseSpeedChange = useCallback((newSpeed: number) => {
    const clamped = Math.max(SPEED_LIMITS.MIN_SPEED, Math.min(SPEED_LIMITS.MAX_SPEED, newSpeed));
    setBaseSpeed(clamped);
    if (isSynchronized) {
      setLeftSpeed(clamped);
      setRightSpeed(clamped);
    }
  }, [isSynchronized]);

  const handleLeftSpeedChange = useCallback((newSpeed: number) => {
    const clamped = Math.max(SPEED_LIMITS.MIN_SPEED, Math.min(SPEED_LIMITS.MAX_SPEED, newSpeed));
    setLeftSpeed(clamped);
    if (isSynchronized) {
      setRightSpeed(clamped);
      setBaseSpeed(clamped);
    }
  }, [isSynchronized]);

  const handleRightSpeedChange = useCallback((newSpeed: number) => {
    const clamped = Math.max(SPEED_LIMITS.MIN_SPEED, Math.min(SPEED_LIMITS.MAX_SPEED, newSpeed));
    setRightSpeed(clamped);
    if (isSynchronized) {
      setLeftSpeed(clamped);
      setBaseSpeed(clamped);
    }
  }, [isSynchronized]);

  // ── Safety Watchdogs: Stop on Window Blur, Tab Hidden, Focus Lost ──────────
  useEffect(() => {
    const handleBlur = () => {
      stopMovement();
      setActiveKeys({});
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopMovement();
        setActiveKeys({});
      }
    };

    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (heartbeatTimerRef.current) clearInterval(heartbeatTimerRef.current);
    };
  }, [stopMovement]);

  // ── Keyboard WASD / Arrow Key Listeners ─────────────────────────────────────
  useEffect(() => {
    const isInputElement = (el: EventTarget | null) => {
      if (!el) return false;
      const tag = (el as HTMLElement).tagName?.toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select';
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isInputElement(e.target)) return;

      const key = e.key.toLowerCase();
      if (['w', 'arrowup', 's', 'arrowdown', 'a', 'arrowleft', 'd', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }

      if (e.repeat) return;

      setActiveKeys((prev) => ({ ...prev, [key]: true }));

      if (key === ' ') {
        triggerEmergencyStop();
        return;
      }

      if (key === 'w' || key === 'arrowup') {
        startMovement('FORWARD');
      } else if (key === 's' || key === 'arrowdown') {
        startMovement('REVERSE');
      } else if (key === 'a' || key === 'arrowleft') {
        startMovement('LEFT');
      } else if (key === 'd' || key === 'arrowright') {
        startMovement('RIGHT');
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (isInputElement(e.target)) return;

      const key = e.key.toLowerCase();
      setActiveKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });

      if (
        ((key === 'w' || key === 'arrowup') && activeDirectionRef.current === 'FORWARD') ||
        ((key === 's' || key === 'arrowdown') && activeDirectionRef.current === 'REVERSE') ||
        ((key === 'a' || key === 'arrowleft') && activeDirectionRef.current === 'LEFT') ||
        ((key === 'd' || key === 'arrowright') && activeDirectionRef.current === 'RIGHT')
      ) {
        stopMovement();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [startMovement, stopMovement, triggerEmergencyStop]);

  return {
    activeDirection,
    inputMode,
    setInputMode,
    baseSpeed,
    leftSpeed,
    rightSpeed,
    isSynchronized,
    setIsSynchronized,
    leftEnabled,
    setLeftEnabled,
    rightEnabled,
    setRightEnabled,
    isEmergencyStopped,
    lastCommand,
    activeKeys,
    startMovement,
    stopMovement,
    triggerEmergencyStop,
    clearEmergencyStop,
    handleBaseSpeedChange,
    handleLeftSpeedChange,
    handleRightSpeedChange,
  };
}
