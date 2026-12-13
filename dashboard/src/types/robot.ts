export type ConnectionStatus = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'RECONNECTING';

export type OperatingMode = 'MANUAL' | 'ASSISTED' | 'AUTONOMOUS';

export type MovementDirection = 'STOP' | 'FORWARD' | 'REVERSE' | 'LEFT' | 'RIGHT';

export interface MotorTelemetry {
  enabled: boolean;
  targetSpeed: number;     // 0 - 100%
  currentPwm: number;      // -255 to 255 (or -1.0 to 1.0)
  direction: 'FWD' | 'REV' | 'IDLE';
  currentAmps: number;     // A
  encoderRpm: number;      // RPM
  encoderTicks: number;    // Count
  temperatureC: number;    // °C
  fault: string | null;
}

export interface IMUTelemetry {
  rollDeg: number;         // Roll in degrees
  pitchDeg: number;        // Pitch in degrees
  yawDeg: number;          // Yaw in degrees
  accelX: number;          // m/s^2
  accelY: number;          // m/s^2
  accelZ: number;          // m/s^2
  gyroZ: number;           // rad/s
}

export interface ToFTelemetry {
  frontMinMm: number;      // Closest detected obstacle mm
  frontAvgMm: number;      // Center beam mm
  leftClearanceMm: number; // Left flank clearance mm
  rightClearanceMm: number;// Right flank clearance mm
  gridZones?: number[];    // 64-zone (8x8) distances in mm
}

export interface RobotTelemetry {
  timestamp: number;
  batteryVoltage: number;  // Volts (nominal 11.1V - 12.6V)
  batteryPercent: number;  // 0 - 100%
  totalCurrentAmps: number;// Armature current sum
  leftSpeedMmS: number;    // Forward velocity mm/s
  rightSpeedMmS: number;   // mm/s
  chassisVelocityMmS: number;
  yawRateRadS: number;
  
  imu: IMUTelemetry;
  tof: ToFTelemetry;
  motorLeft: MotorTelemetry;
  motorRight: MotorTelemetry;

  // Stance contact states for 8 legs: [L0, L1, L2, L3, R0, R1, R2, R3]
  legContacts: boolean[];

  wifiRssi: number;        // dBm (e.g. -55 dBm)
  loopFrequencyHz: number; // e.g. 50.0 Hz
  esp32UptimeSeconds: number;
  isStalled: boolean;
  isTilted: boolean;
  emergencyStopped: boolean;
}

export type CommProtocol = 'SIMULATION' | 'WEBSOCKET' | 'REST';

export interface ESP32Config {
  protocol: CommProtocol;
  ipAddress: string;
  port: number;
  wsPath: string;
  restEndpoint: string;
  heartbeatIntervalMs: number;
  commandTimeoutMs: number;
  reconnectIntervalMs: number;
  commandFormat: 'JSON' | 'ASCII' | 'RAW_PWM';
}

export interface MotionCommand {
  direction: MovementDirection;
  speed: number;           // 0 - 100%
  leftPwm: number;         // -1.0 to 1.0 or -255 to 255
  rightPwm: number;        // -1.0 to 1.0 or -255 to 255
  timestamp: number;
  emergencyStop?: boolean;
}
