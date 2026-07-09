import React, { useEffect, useRef } from 'react';

interface PendulumCanvasProps {
  jointsCount: number;
}

const PendulumCanvas: React.FC<PendulumCanvasProps> = ({ jointsCount }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Create an offscreen canvas to store the permanent trail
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

    // Re-initialize trail when jointsCount changes so it doesn't draw a line jumping
    trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
    prevX = undefined;
    prevY = undefined;

    // Initialize arms
    const arms = Array.from({ length: jointsCount }).map((_, index) => {
      const distanceFromTip = jointsCount - 1 - index;
      const direction = distanceFromTip % 2 === 0 ? 1 : -1;
      // Start with 0.03 for the tip, and increment slightly for inner joints
      const speed = direction * (0.03 + distanceFromTip * 0.015);
      
      return {
        angle: 0,
        speed: speed
      };
    });

    let animationFrameId: number;

    const render = () => {
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      
      // Total max radius
      const totalR = Math.min(canvas.width, canvas.height) * 0.4;
      // Length per arm (evenly divided)
      const armLength = totalR / jointsCount;

      // Update angles
      for (let i = 0; i < arms.length; i++) {
        arms[i].angle += arms[i].speed;
      }

      // Find the tip coordinates
      let tipX = cx;
      let tipY = cy;
      for (let i = 0; i < arms.length; i++) {
        tipX += armLength * Math.sin(arms[i].angle);
        tipY += armLength * Math.cos(arms[i].angle);
      }

      // Draw the new segment of the trail
      if (prevX !== undefined && prevY !== undefined) {
        trailCtx.beginPath();
        trailCtx.moveTo(prevX, prevY);
        trailCtx.lineTo(tipX, tipY);
        trailCtx.strokeStyle = '#ffffff';
        trailCtx.lineWidth = 2; // Thickness of the trail
        
        trailCtx.shadowBlur = 5;
        trailCtx.shadowColor = '#ffffff';
        trailCtx.stroke();
        trailCtx.shadowBlur = 0;
      }
      
      prevX = tipX;
      prevY = tipY;

      // Clear the main canvas completely
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw the permanent trail from the offscreen canvas
      ctx.drawImage(trailCanvas, 0, 0);

      // Draw arms
      let currentX = cx;
      let currentY = cy;
      
      // Draw center anchor
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#222';
      ctx.fill();
      ctx.strokeStyle = '#444';
      ctx.stroke();

      for (let i = 0; i < arms.length; i++) {
        const nextX = currentX + armLength * Math.sin(arms[i].angle);
        const nextY = currentY + armLength * Math.cos(arms[i].angle);
        
        // Draw line
        ctx.beginPath();
        ctx.moveTo(currentX, currentY);
        ctx.lineTo(nextX, nextY);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        // Draw joint or bob
        ctx.beginPath();
        if (i === arms.length - 1) {
          // Tip bob (white glowing circle)
          ctx.arc(nextX, nextY, 6, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.shadowBlur = 15;
          ctx.shadowColor = '#ffffff';
          ctx.fill();
          ctx.shadowBlur = 0;
        } else {
          // Inner joint
          ctx.arc(nextX, nextY, 3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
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
  }, [jointsCount]);

  return (
    <canvas 
      ref={canvasRef} 
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  );
};

export default PendulumCanvas;
