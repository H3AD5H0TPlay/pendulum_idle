import React, { useState } from 'react';
import PendulumCanvas from './components/PendulumCanvas';
import './index.css';

function App() {
  const [jointsCount, setJointsCount] = useState(1);
  const [baseSpeed, setBaseSpeed] = useState(0.04);

  const addJoint = () => {
    setJointsCount(prev => prev + 1);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <PendulumCanvas jointsCount={jointsCount} baseSpeed={baseSpeed} />
      
      <div className="control-panel">
        <button className="upgrade-button" onClick={addJoint}>
          <span>➕ Add Joint</span>
          <span style={{ opacity: 0.6, fontSize: '0.85em' }}>(Current: {jointsCount})</span>
        </button>
        
        <div style={{ marginTop: '10px' }}>
          <div className="header">
            <span>Motor Speed</span>
            <span>{baseSpeed.toFixed(3)}</span>
          </div>
          <input 
            type="range" 
            min="-0.15" 
            max="0.15" 
            step="0.005" 
            value={baseSpeed} 
            onChange={(e) => setBaseSpeed(parseFloat(e.target.value))} 
          />
        </div>
      </div>
    </div>
  );
}

export default App;
