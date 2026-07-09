import React, { useState } from 'react';
import PendulumCanvas from './components/PendulumCanvas';
import './index.css';

function App() {
  const [jointsCount, setJointsCount] = useState(1);

  const addJoint = () => {
    setJointsCount(prev => prev + 1);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <PendulumCanvas jointsCount={jointsCount} />
      
      <button className="upgrade-button" onClick={addJoint}>
        <span>➕ Add Joint</span>
        <span style={{ opacity: 0.6, fontSize: '0.85em' }}>(Current: {jointsCount})</span>
      </button>
    </div>
  );
}

export default App;
