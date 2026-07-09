import React, { useEffect, useRef } from 'react';

const PendulumCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas to full window size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      // Clear with black on resize
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Physics variables
    const r = Math.min(canvas.width, canvas.height) * 0.3; // Length of pendulum arm
    let theta = Math.PI / 4; // Start at 45 degrees
    let theta_v = 0.0; // Angular velocity
    let theta_a = 0.0; // Angular acceleration
    const g = 0.8; // Gravity (tuned for satisfying speed)
    const damping = 0.9995; // Very low friction for "idle" feel

    let animationFrameId: number;

    const render = () => {
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Physics calculation
      // a = (-g / r) * sin(theta)
      theta_a = (-1 * g / r) * Math.sin(theta);
      
      // Euler integration
      theta_v += theta_a;
      theta_v *= damping;
      theta += theta_v;

      // Calculate bob position (polar to Cartesian)
      const x = cx + r * Math.sin(theta);
      const y = cy + r * Math.cos(theta);

      // Fade trail effect: draw a very transparent black rectangle over the canvas
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw arm
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw center anchor
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#222';
      ctx.fill();
      ctx.strokeStyle = '#444';
      ctx.stroke();

      // Draw glowing bob
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#00ffcc'; // Nice neon cyan color
      
      // Add glow
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00ffcc';
      ctx.fill();
      
      // Reset shadow for next frame
      ctx.shadowBlur = 0;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  );
};

export default PendulumCanvas;
