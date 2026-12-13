import { ConnectionStatus, ESP32Config, MotionCommand, RobotTelemetry } from '../types/robot';
import { INITIAL_TELEMETRY, SAFETY_THRESHOLDS, DEFAULT_ESP32_CONFIG } from '../config/constants';

type TelemetryCallback = (telemetry: RobotTelemetry) => void;
type StatusCallback = (status: ConnectionStatus) => void;
type LogCallback = (level: 'INFO' | 'WARN' | 'ERROR' | 'OK', message: string) => void;

export class ESP32Client {
  private config: ESP32Config;
  private status: ConnectionStatus = 'DISCONNECTED';
  private ws: WebSocket | null = null;
  private pollInterval: any = null;
  private simInterval: any = null;
  private lastHeartbeat: number = Date.now();
  private telemetrySubscribers: Set<TelemetryCallback> = new Set();
  private statusSubscribers: Set<StatusCallback> = new Set();
  private logSubscribers: Set<LogCallback> = new Set();

  // Internal simulated physics state for High-Fidelity SITL preview
  private simState = {
    x_mm: 0,
    y_mm: 0,
    heading_rad: 0,
    theta_left: 0,
    theta_right: 0,
    omega_left: 0,
    omega_right: 0,
    current_cmd: { left: 0, right: 0 },
    battery_v: 12.35,
    distance_to_obstacle_mm: 2800,
    uptime_sec: 140,
    last_tick: Date.now(),
  };

  constructor(config: ESP32Config) {
    this.config = config;
  }

  public updateConfig(newConfig: Partial<ESP32Config>) {
    const protocolChanged = newConfig.protocol && newConfig.protocol !== this.config.protocol;
    this.config = { ...this.config, ...newConfig };

    if (protocolChanged) {
      this.disconnect();
      this.connect();
    }
  }

  public getConfig(): ESP32Config {
    return { ...this.config };
  }

  public getStatus(): ConnectionStatus {
    return this.status;
  }

  public subscribeTelemetry(cb: TelemetryCallback): () => void {
    this.telemetrySubscribers.add(cb);
    return () => this.telemetrySubscribers.delete(cb);
  }

  public subscribeStatus(cb: StatusCallback): () => void {
    this.statusSubscribers.add(cb);
    cb(this.status);
    return () => this.statusSubscribers.delete(cb);
  }

  public subscribeLogs(cb: LogCallback): () => void {
    this.logSubscribers.add(cb);
    return () => this.logSubscribers.delete(cb);
  }

  private notifyStatus(newStatus: ConnectionStatus) {
    this.status = newStatus;
    this.statusSubscribers.forEach((cb) => cb(newStatus));
  }

  private notifyTelemetry(telemetry: RobotTelemetry) {
    this.telemetrySubscribers.forEach((cb) => cb(telemetry));
  }

  private log(level: 'INFO' | 'WARN' | 'ERROR' | 'OK', message: string) {
    this.logSubscribers.forEach((cb) => cb(level, message));
  }

  public connect() {
    if (this.status === 'CONNECTED' || this.status === 'CONNECTING') return;

    this.notifyStatus('CONNECTING');
    this.log('INFO', `Connecting via protocol [${this.config.protocol}] to ${this.config.ipAddress}:${this.config.port}...`);

    if (this.config.protocol === 'SIMULATION') {
      this.startSimulation();
      return;
    }

    if (this.config.protocol === 'WEBSOCKET') {
      this.connectWebSocket();
    } else {
      this.startRestPolling();
    }
  }

  public disconnect() {
    if (this.simInterval) {
      clearInterval(this.simInterval);
      this.simInterval = null;
    }

    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }

    if (this.ws) {
      this.ws.onclose = null;
      this.ws.onerror = null;
      this.ws.close();
      this.ws = null;
    }

    this.notifyStatus('DISCONNECTED');
    this.log('WARN', 'Link disconnected.');
  }

  // ─── WebSocket Link ────────────────────────────────────────────────────────
  private connectWebSocket() {
    const url = `ws://${this.config.ipAddress}:${this.config.port}${this.config.wsPath}`;
    try {
      this.ws = new WebSocket(url);

      const timeout = setTimeout(() => {
        if (this.ws && this.ws.readyState !== WebSocket.OPEN) {
          this.ws.close();
          this.notifyStatus('DISCONNECTED');
          this.log('ERROR', `WebSocket connection timed out to ${url}`);
        }
      }, this.config.commandTimeoutMs);

      this.ws.onopen = () => {
        clearTimeout(timeout);
        this.notifyStatus('CONNECTED');
        this.log('OK', `WebSocket established on ${url}`);
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleIncomingTelemetry(data);
        } catch {
          // Plain ASCII parsing fallback (e.g. "P90" or "TL 12.2 0.8 1450")
          this.handleAsciiTelemetry(event.data);
        }
      };

      this.ws.onerror = (e) => {
        this.log('ERROR', `WebSocket link fault.`);
      };

      this.ws.onclose = () => {
        this.notifyStatus('DISCONNECTED');
        this.log('WARN', `WebSocket closed. Retrying in ${this.config.reconnectIntervalMs}ms...`);
        setTimeout(() => {
          if (this.config.protocol === 'WEBSOCKET' && this.status === 'DISCONNECTED') {
            this.connect();
          }
        }, this.config.reconnectIntervalMs);
      };
    } catch (err: any) {
      this.notifyStatus('DISCONNECTED');
      this.log('ERROR', `Socket instantiation failed: ${err?.message || err}`);
    }
  }

  // ─── REST Polling Link ─────────────────────────────────────────────────────
  private startRestPolling() {
    const baseUrl = `http://${this.config.ipAddress}:${this.config.port}`;
    this.notifyStatus('CONNECTED');
    this.log('OK', `REST HTTP Link active to ${baseUrl}`);

    this.pollInterval = setInterval(async () => {
      try {
        const controller = new AbortController();
        const tid = setTimeout(() => controller.abort(), 800);
        const res = await fetch(`${baseUrl}/api/telemetry`, { signal: controller.signal });
        clearTimeout(tid);
        if (res.ok) {
          const data = await res.json();
          this.handleIncomingTelemetry(data);
          if (this.status !== 'CONNECTED') this.notifyStatus('CONNECTED');
        }
      } catch (err) {
        if (this.status === 'CONNECTED') {
          this.notifyStatus('RECONNECTING');
          this.log('WARN', `REST telemetry poll missed a frame.`);
        }
      }
    }, 100);
  }

  // ─── High-Fidelity SITL Kinematics Simulation ──────────────────────────────
  private startSimulation() {
    this.simState.uptime_sec = 0;
    this.simState.last_tick = Date.now();
    this.notifyStatus('CONNECTED');
    this.log('OK', 'PARASYTE SITL Kinematics & Physics Engine Initialized (50 Hz).');

    const DT = 0.02; // 50 Hz physics tick
    const PHASE_OFFSETS = [0.0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]; // 90° quadrature gait

    this.simInterval = setInterval(() => {
      this.simState.uptime_sec += DT;

      const targetL = this.simState.current_cmd.left * 12.56; // max ~12.56 rad/s crank
      const targetR = this.simState.current_cmd.right * 12.56;

      // Mechanical inertia time constant (alpha = 0.25)
      this.simState.omega_left += 0.25 * (targetL - this.simState.omega_left);
      this.simState.omega_right += 0.25 * (targetR - this.simState.omega_right);

      this.simState.theta_left = (this.simState.theta_left + this.simState.omega_left * DT) % (2.0 * Math.PI);
      this.simState.theta_right = (this.simState.theta_right + this.simState.omega_right * DT) % (2.0 * Math.PI);

      // Check 8-leg stance contacts (4 left, 4 right)
      // Stance occurs when crank is in lower half of trajectory
      const legContacts: boolean[] = [];
      let leftGroundCount = 0;
      let rightGroundCount = 0;

      for (let i = 0; i < 4; i++) {
        const th_l = (this.simState.theta_left + PHASE_OFFSETS[i]) % (2.0 * Math.PI);
        const in_stance_l = th_l >= 0.8 && th_l <= 2.6; // stance phase
        legContacts.push(in_stance_l);
        if (in_stance_l) leftGroundCount++;
      }

      for (let i = 0; i < 4; i++) {
        const th_r = (this.simState.theta_right + PHASE_OFFSETS[i]) % (2.0 * Math.PI);
        const in_stance_r = th_r >= 0.8 && th_r <= 2.6;
        legContacts.push(in_stance_r);
        if (in_stance_r) rightGroundCount++;
      }

      // Linear velocity from grounded feet (mm/s)
      const v_l = this.simState.omega_left * 8.5; // mm/s
      const v_r = this.simState.omega_right * 8.5;
      const v_chassis = (v_l + v_r) / 2.0;
      const omega_yaw = (v_r - v_l) / 180.0; // track width 180mm

      // Integrate 2D displacement
      this.simState.heading_rad += omega_yaw * DT;
      this.simState.x_mm += v_chassis * Math.cos(this.simState.heading_rad) * DT;
      this.simState.y_mm += v_chassis * Math.sin(this.simState.heading_rad) * DT;

      // Realistic motor currents (Amperes) with load and noise
      const base_current = 0.18;
      const load_l = Math.abs(this.simState.omega_left) * 0.04 + (Math.random() - 0.5) * 0.02;
      const load_r = Math.abs(this.simState.omega_right) * 0.04 + (Math.random() - 0.5) * 0.02;
      const current_l = base_current + Math.max(0, load_l);
      const current_r = base_current + Math.max(0, load_r);
      const total_current = current_l + current_r;

      // Battery voltage gradual discharge + temporary IR sag under load
      this.simState.battery_v = Math.max(10.8, this.simState.battery_v - 0.0005 * DT);
      const effective_battery_v = Math.max(10.5, this.simState.battery_v - 0.08 * total_current);
      const battery_pct = Math.round(((effective_battery_v - 10.8) / (12.6 - 10.8)) * 100);

      // Dynamic ToF Raycasting distance to virtual pillar ahead
      const dist_to_origin_obstacle = Math.hypot(800.0 - this.simState.x_mm, 0.0 - this.simState.y_mm);
      const forward_tof = Math.max(120, Math.min(4000, dist_to_origin_obstacle + (Math.random() - 0.5) * 15));

      // Realistic IMU roll/pitch rocking from weight shifts
      const walking_vibe = (leftGroundCount + rightGroundCount) * 0.2;
      const roll_deg = Math.sin(this.simState.theta_left * 2) * 2.8 + (Math.random() - 0.5) * 0.4;
      const pitch_deg = Math.cos(this.simState.theta_left * 2) * 1.9 + (Math.random() - 0.5) * 0.4;
      const yaw_deg = ((this.simState.heading_rad * 180) / Math.PI) % 360;

      const telemetry: RobotTelemetry = {
        timestamp: Date.now(),
        batteryVoltage: parseFloat(effective_battery_v.toFixed(2)),
        batteryPercent: Math.min(100, Math.max(0, battery_pct)),
        totalCurrentAmps: parseFloat(total_current.toFixed(2)),
        leftSpeedMmS: parseFloat(v_l.toFixed(1)),
        rightSpeedMmS: parseFloat(v_r.toFixed(1)),
        chassisVelocityMmS: parseFloat(v_chassis.toFixed(1)),
        yawRateRadS: parseFloat(omega_yaw.toFixed(2)),
        imu: {
          rollDeg: parseFloat(roll_deg.toFixed(1)),
          pitchDeg: parseFloat(pitch_deg.toFixed(1)),
          yawDeg: parseFloat(yaw_deg.toFixed(1)),
          accelX: parseFloat((Math.sin(pitch_deg * (Math.PI / 180)) * 9.81).toFixed(2)),
          accelY: parseFloat((Math.sin(roll_deg * (Math.PI / 180)) * 9.81).toFixed(2)),
          accelZ: 9.81,
          gyroZ: parseFloat(omega_yaw.toFixed(2)),
        },
        tof: {
          frontMinMm: Math.round(forward_tof),
          frontAvgMm: Math.round(forward_tof + 80),
          leftClearanceMm: Math.round(Math.max(300, forward_tof + 350)),
          rightClearanceMm: Math.round(Math.max(300, forward_tof + 400)),
        },
        motorLeft: {
          enabled: true,
          targetSpeed: Math.round(Math.abs(this.simState.current_cmd.left) * 100),
          currentPwm: Math.round(this.simState.current_cmd.left * 255),
          direction: this.simState.current_cmd.left > 0 ? 'FWD' : this.simState.current_cmd.left < 0 ? 'REV' : 'IDLE',
          currentAmps: parseFloat(current_l.toFixed(2)),
          encoderRpm: Math.round((Math.abs(this.simState.omega_left) * 60) / (2 * Math.PI)),
          encoderTicks: Math.round(this.simState.theta_left * 57.3),
          temperatureC: 34.2,
          fault: null,
        },
        motorRight: {
          enabled: true,
          targetSpeed: Math.round(Math.abs(this.simState.current_cmd.right) * 100),
          currentPwm: Math.round(this.simState.current_cmd.right * 255),
          direction: this.simState.current_cmd.right > 0 ? 'FWD' : this.simState.current_cmd.right < 0 ? 'REV' : 'IDLE',
          currentAmps: parseFloat(current_r.toFixed(2)),
          encoderRpm: Math.round((Math.abs(this.simState.omega_right) * 60) / (2 * Math.PI)),
          encoderTicks: Math.round(this.simState.theta_right * 57.3),
          temperatureC: 33.8,
          fault: null,
        },
        legContacts,
        wifiRssi: -54,
        loopFrequencyHz: 50.0,
        esp32UptimeSeconds: Math.floor(this.simState.uptime_sec),
        isStalled: total_current > SAFETY_THRESHOLDS.STALL_CURRENT_AMPS,
        isTilted: Math.abs(pitch_deg) > SAFETY_THRESHOLDS.MAX_TILT_DEG || Math.abs(roll_deg) > SAFETY_THRESHOLDS.MAX_TILT_DEG,
        emergencyStopped: false,
      };

      this.notifyTelemetry(telemetry);
    }, 20); // 50 Hz
  }

  // ─── Command Transmission ──────────────────────────────────────────────────
  public sendCommand(cmd: MotionCommand) {
    this.lastHeartbeat = Date.now();

    if (this.config.protocol === 'SIMULATION') {
      if (cmd.emergencyStop) {
        this.simState.current_cmd = { left: 0, right: 0 };
        this.log('WARN', 'EMERGENCY STOP EXECUTED ON SIMULATOR');
        return;
      }
      this.simState.current_cmd = { left: cmd.leftPwm, right: cmd.rightPwm };
      return;
    }

    if (this.status !== 'CONNECTED') {
      return; // Can't send while offline
    }

    // Prepare packet according to selected command format
    if (this.config.commandFormat === 'JSON') {
      const payload = JSON.stringify({
        cmd: cmd.direction,
        left: cmd.leftPwm,
        right: cmd.rightPwm,
        speed: cmd.speed,
        estop: !!cmd.emergencyStop,
        ts: cmd.timestamp,
      });

      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(payload);
      } else {
        // Send via REST POST
        fetch(`http://${this.config.ipAddress}:${this.config.port}${this.config.restEndpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        }).catch((e) => this.log('ERROR', `HTTP Command failed: ${e}`));
      }
    } else if (this.config.commandFormat === 'ASCII') {
      // Direct firmware.ino ASCII protocol (e.g. "M <left> <right>\n" or "STOP\n")
      const asciiCmd = cmd.emergencyStop
        ? 'STOP\n'
        : `M ${Math.round(cmd.leftPwm * 255)} ${Math.round(cmd.rightPwm * 255)}\n`;
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(asciiCmd);
      }
    }
  }

  private handleIncomingTelemetry(data: any) {
    if (!data) return;
    const telemetry: RobotTelemetry = {
      ...INITIAL_TELEMETRY,
      ...data,
      timestamp: Date.now(),
    };
    this.notifyTelemetry(telemetry);
  }

  private handleAsciiTelemetry(text: string) {
    // Basic parser for raw serial echoes like "P90" or "B 12.2"
    this.log('INFO', `Received ASCII: ${text.trim()}`);
  }
}

// Singleton export
let clientInstance: ESP32Client | null = null;

export function getESP32Client(config: ESP32Config = DEFAULT_ESP32_CONFIG): ESP32Client {
  if (!clientInstance) {
    clientInstance = new ESP32Client(config);
    clientInstance.connect();
  }
  return clientInstance;
}
