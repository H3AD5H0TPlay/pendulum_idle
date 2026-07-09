import React, { useEffect, useRef } from 'react';

interface PendulumCanvasProps {
  jointsCount: number;
  baseSpeed: number;
}

interface ArmState {
  angle: number;
  speed: number;
  accel: number;
}

const PendulumCanvas: React.FC<PendulumCanvasProps> = ({ jointsCount, baseSpeed }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const armsRef = useRef<ArmState[]>([]);

  // Initialize or resize the arms array while preserving existing state
  useEffect(() => {
    const newArms = Array.from({ length: jointsCount }).map((_, index) => {
      if (armsRef.current[index]) {
        return armsRef.current[index];
      }
      return {
        angle: index === 0 ? 0 : Math.PI, // Free arms start hanging down
        speed: 0,
        accel: 0
      };
    });
    armsRef.current = newArms;
  }, [jointsCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const trailCanvas = document.createElement('canvas');
    const trailCtx = trailCanvas.getContext('2d');
    if (!trailCtx) return;

    let prevX: number | undefined;
    let prevY: number | undefined;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      trailCanvas.width = window.innerWidth;
      trailCanvas.height = window.innerHeight;
      
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
      
      prevX = undefined;
      prevY = undefined;
    };
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Clear trail if joints count changed
    trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
    prevX = undefined;
    prevY = undefined;

    let animationFrameId: number;

    const g = 0.5; // Gravity
    const damping = 0.995; // Damping to prevent chaotic explosion

    const render = () => {
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      
      const totalR = Math.min(canvas.width, canvas.height) * 0.4;
      const armLength = totalR / jointsCount;

      let currentPivotAX = 0;
      let currentPivotAY = 0;

      for (let i = 0; i < armsRef.current.length; i++) {
        const arm = armsRef.current[i];
        
        if (i === 0) {
          // Base arm is driven by the motor
          arm.speed = baseSpeed;
          arm.angle += arm.speed;
          
          // Analytic acceleration of the tip of the base arm
          currentPivotAX = -armLength * arm.speed * arm.speed * Math.sin(arm.angle);
          currentPivotAY = -armLength * arm.speed * arm.speed * Math.cos(arm.angle);
        } else {
          // Free arms feel gravity and the acceleration of their pivot
          const gravityTorque = (-g / armLength) * Math.sin(arm.angle);
          const pivotTorque = (currentPivotAX * Math.cos(arm.angle) - currentPivotAY * Math.sin(arm.angle)) / armLength;
          
          arm.accel = gravityTorque + pivotTorque;
          arm.speed += arm.accel;
          arm.speed *= damping;
          arm.angle += arm.speed;
          
          // Calculate this arm's tip acceleration for the NEXT arm
          const relAx = -armLength * arm.speed * arm.speed * Math.sin(arm.angle) + armLength * arm.accel * Math.cos(arm.angle);
          const relAy = -armLength * arm.speed * arm.speed * Math.cos(arm.angle) - armLength * arm.accel * Math.sin(arm.angle);
          
          currentPivotAX += relAx;
          currentPivotAY += relAy;
        }
      }

      // Calculate positions
      let tipX = cx;
      let tipY = cy;
      for (let i = 0; i < armsRef.current.length; i++) {
        tipX += armLength * Math.sin(armsRef.current[i].angle);
        tipY += armLength * Math.cos(armsRef.current[i].angle);
      }

      if (prevX !== undefined && prevY !== undefined) {
        trailCtx.beginPath();
        trailCtx.moveTo(prevX, prevY);
        trailCtx.lineTo(tipX, tipY);
        trailCtx.strokeStyle = '#ffffff';
        trailCtx.lineWidth = 2; 
        trailCtx.lineCap = 'round';
        
        trailCtx.shadowBlur = 5;
        trailCtx.shadowColor = '#ffffff';
        trailCtx.stroke();
        trailCtx.shadowBlur = 0;
      }
      
      prevX = tipX;
      prevY = tipY;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(trailCanvas, 0, 0);

      // Draw arms
      let currentX = cx;
      let currentY = cy;
      
      // Center motor base
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#222';
      ctx.fill();
      ctx.strokeStyle = '#555';
      ctx.lineWidth = 4;
      ctx.stroke();
      
      // Small inner detail
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#000';
      ctx.fill();

      for (let i = 0; i < armsRef.current.length; i++) {
        const arm = armsRef.current[i];
        const nextX = currentX + armLength * Math.sin(arm.angle);
        const nextY = currentY + armLength * Math.cos(arm.angle);
        
        // Draw thick physical arm
        ctx.beginPath();
        ctx.moveTo(currentX, currentY);
        ctx.lineTo(nextX, nextY);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.stroke();
        
        // Draw joint or bob
        ctx.beginPath();
        if (i === armsRef.current.length - 1) {
          // Tip bob (white glowing circle)
          ctx.arc(nextX, nextY, 8, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.shadowBlur = 20;
          ctx.shadowColor = '#ffffff';
          ctx.fill();
          ctx.shadowBlur = 0;
        } else {
          // Metal joint
          ctx.arc(nextX, nextY, 8, 0, Math.PI * 2);
          ctx.fillStyle = '#333';
          ctx.fill();
          ctx.strokeStyle = '#777';
          ctx.lineWidth = 2;
          ctx.stroke();
          // Inner dot
          ctx.beginPath();
          ctx.arc(nextX, nextY, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#000';
          ctx.fill();
        }
        
        currentX = nextX;
        currentY = nextY;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [jointsCount, baseSpeed]);

  return (
    <canvas 
      ref={canvasRef} 
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  );
};

export default PendulumCanvas;
