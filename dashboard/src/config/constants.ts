import { ESP32Config, RobotTelemetry } from '../types/robot';

export const DEFAULT_ESP32_CONFIG: ESP32Config = {
  protocol: 'SIMULATION', // Out of the box, loads fully interactive SITL preview mode!
  ipAddress: '192.168.4.1',
  port: 80,
  wsPath: '/ws',
  restEndpoint: '/api/cmd',
  heartbeatIntervalMs: 50,    // 20Hz - 50Hz control cadence
  commandTimeoutMs: 1500,
  reconnectIntervalMs: 3000,
  commandFormat: 'JSON',
};

export const INITIAL_TELEMETRY: RobotTelemetry = {
  timestamp: Date.now(),
  batteryVoltage: 12.24,
  batteryPercent: 88,
  totalCurrentAmps: 0.38,
  leftSpeedMmS: 0,
  rightSpeedMmS: 0,
  chassisVelocityMmS: 0,
  yawRateRadS: 0,
  imu: {
    rollDeg: 0.4,
    pitchDeg: -1.2,
    yawDeg: 0.0,
    accelX: 0.02,
    accelY: -0.01,
    accelZ: 9.81,
    gyroZ: 0.0,
  },
  tof: {
    frontMinMm: 2450,
    frontAvgMm: 2800,
    leftClearanceMm: 1250,
    rightClearanceMm: 1400,
    gridZones: new Array(64).fill(2500),
  },
  motorLeft: {
    enabled: true,
    targetSpeed: 0,
    currentPwm: 0,
    direction: 'IDLE',
    currentAmps: 0.19,
    encoderRpm: 0,
    encoderTicks: 0,
    temperatureC: 32.4,
    fault: null,
  },
  motorRight: {
    enabled: true,
    targetSpeed: 0,
    currentPwm: 0,
    direction: 'IDLE',
    currentAmps: 0.19,
    encoderRpm: 0,
    encoderTicks: 0,
    temperatureC: 32.1,
    fault: null,
  },
  legContacts: [true, true, true, true, true, true, true, true],
  wifiRssi: -58,
  loopFrequencyHz: 50.0,
  esp32UptimeSeconds: 142,
  isStalled: false,
  isTilted: false,
  emergencyStopped: false,
};

export const SPEED_LIMITS = {
  MIN_SPEED: 0,
  MAX_SPEED: 100,
  DEFAULT_SPEED: 65,
  FINE_STEP: 5,
};

export const SAFETY_THRESHOLDS = {
  MAX_TILT_DEG: 35.0,
  STALL_CURRENT_AMPS: 1.8,
  CRITICAL_FRONT_MM: 350.0,
  WARNING_FRONT_MM: 750.0,
  MIN_BATTERY_V: 10.5,
  MAX_BATTERY_V: 12.6,
};
