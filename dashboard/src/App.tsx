import React, { useState } from 'react';
import { TopNav } from './components/TopNav';
import { RobotViewport } from './components/RobotViewport';
import { MotionControlPad } from './components/MotionControlPad';
import { MotorControlPanel } from './components/MotorControlPanel';
import { TelemetryPanel } from './components/TelemetryPanel';
import { ModeSelector } from './components/ModeSelector';
import { SettingsModal } from './components/SettingsModal';
import { TerminalLogDrawer } from './components/TerminalLogDrawer';
import { useTelemetry } from './hooks/useTelemetry';
import { useRobotControl } from './hooks/useRobotControl';
import { getESP32Client } from './services/esp32Client';
import { OperatingMode, ESP32Config } from './types/robot';

export const App: React.FC = () => {
  const client = getESP32Client();
  const [operatingMode, setOperatingMode] = useState<OperatingMode>('MANUAL');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [currentConfig, setCurrentConfig] = useState<ESP32Config>(client.getConfig());

  // Real-time telemetry & connection state
  const { telemetry, connectionStatus, isStale, logs } = useTelemetry();

  // Robot motion & motor controls
  const {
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
  } = useRobotControl({
    operatingMode,
  });

  const isConnected = connectionStatus === 'CONNECTED';

  const handleSaveConfig = (newConfig: ESP32Config) => {
    client.updateConfig(newConfig);
    setCurrentConfig(newConfig);
  };

  return (
    <div className="min-h-screen bg-[#06080e] text-slate-100 flex flex-col font-sans pb-12">
      {/* Top Navigation Bar */}
      <TopNav
        connectionStatus={connectionStatus}
        operatingMode={operatingMode}
        wifiRssi={telemetry.wifiRssi}
        uptimeSeconds={telemetry.esp32UptimeSeconds}
        isEmergencyStopped={isEmergencyStopped}
        onEmergencyStop={triggerEmergencyStop}
        onClearEmergencyStop={clearEmergencyStop}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isStale={isStale}
        protocol={currentConfig.protocol}
      />

      {/* Main Responsive Grid Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        {/* ── LEFT SECTION: Robot Viewport & Sensor Telemetry (Cols 1 to 7) ── */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Central Robot Viewport */}
          <RobotViewport
            imu={telemetry.imu}
            tof={telemetry.tof}
            legContacts={telemetry.legContacts}
            activeDirection={activeDirection}
            linearSpeedMmS={telemetry.chassisVelocityMmS}
            isStalled={telemetry.isStalled}
            isTilted={telemetry.isTilted}
            isConnected={isConnected}
          />

          {/* Telemetry Sensor Readouts */}
          <TelemetryPanel
            telemetry={telemetry}
            isConnected={isConnected}
            isStale={isStale}
          />
        </div>

        {/* ── RIGHT SECTION: Movement Controls & Motor Drive (Cols 8 to 12) ── */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Motion Control Pad */}
          <MotionControlPad
            activeDirection={activeDirection}
            inputMode={inputMode}
            activeKeys={activeKeys}
            linearVelocityMmS={telemetry.chassisVelocityMmS}
            yawRateRadS={telemetry.yawRateRadS}
            lastCommand={lastCommand}
            isEmergencyStopped={isEmergencyStopped}
            isConnected={isConnected}
            onToggleInputMode={() => setInputMode(inputMode === 'HOLD' ? 'LATCH' : 'HOLD')}
            onStartMovement={startMovement}
            onStopMovement={stopMovement}
            onEmergencyStop={triggerEmergencyStop}
            onClearEmergencyStop={clearEmergencyStop}
          />

          {/* Motor Control / Drive System Panel */}
          <MotorControlPanel
            motorLeft={telemetry.motorLeft}
            motorRight={telemetry.motorRight}
            baseSpeed={baseSpeed}
            leftSpeed={leftSpeed}
            rightSpeed={rightSpeed}
            isSynchronized={isSynchronized}
            leftEnabled={leftEnabled}
            rightEnabled={rightEnabled}
            isConnected={isConnected}
            onBaseSpeedChange={handleBaseSpeedChange}
            onLeftSpeedChange={handleLeftSpeedChange}
            onRightSpeedChange={handleRightSpeedChange}
            onToggleSync={() => setIsSynchronized(!isSynchronized)}
            onToggleLeftEnabled={() => setLeftEnabled(!leftEnabled)}
            onToggleRightEnabled={() => setRightEnabled(!rightEnabled)}
          />

          {/* Operating Mode Selector */}
          <ModeSelector
            currentMode={operatingMode}
            onSelectMode={setOperatingMode}
          />
        </div>
      </main>

      {/* Settings & Configuration Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        config={currentConfig}
        onClose={() => setIsSettingsOpen(false)}
        onSaveConfig={handleSaveConfig}
      />

      {/* Terminal Console Logs Drawer */}
      <TerminalLogDrawer logs={logs} />
    </div>
  );
};

export default App;
