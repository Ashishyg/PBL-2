import { useEffect, useRef } from 'react';

export default function ScoreGauge({ score }) {
  const canvasRef = useRef(null);
  const animatedScore = useRef(0);

  const getColor = (s) => {
    if (s > 70) return '#10b981';
    if (s >= 40) return '#f59e0b';
    return '#ef4444';
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    canvas.width = 260 * dpr;
    canvas.height = 200 * dpr;
    ctx.scale(dpr, dpr);

    const centerX = 130;
    const centerY = 140;
    const radius = 100;
    const startAngle = Math.PI;
    const endAngle = 2 * Math.PI;

    let frame;
    const duration = 1200;
    const startTime = performance.now();
    const startValue = animatedScore.current;

    function draw(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentScore = startValue + (score - startValue) * eased;
      animatedScore.current = currentScore;

      ctx.clearRect(0, 0, 260, 200);

      // Background track
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.lineWidth = 16;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineCap = 'round';
      ctx.stroke();

      // Colored segments (background)
      const segments = [
        { start: 0, end: 0.4, color: 'rgba(239, 68, 68, 0.08)' },
        { start: 0.4, end: 0.7, color: 'rgba(245, 158, 11, 0.08)' },
        { start: 0.7, end: 1, color: 'rgba(16, 185, 129, 0.08)' },
      ];

      segments.forEach(seg => {
        ctx.beginPath();
        ctx.arc(
          centerX, centerY, radius,
          startAngle + seg.start * Math.PI,
          startAngle + seg.end * Math.PI
        );
        ctx.lineWidth = 16;
        ctx.strokeStyle = seg.color;
        ctx.lineCap = 'butt';
        ctx.stroke();
      });

      // Active arc
      const color = getColor(currentScore);
      const scoreAngle = startAngle + (currentScore / 100) * Math.PI;

      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, scoreAngle);
      ctx.lineWidth = 16;
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Glow effect
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, scoreAngle);
      ctx.lineWidth = 16;
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 20;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Needle dot
      const needleX = centerX + radius * Math.cos(scoreAngle);
      const needleY = centerY + radius * Math.sin(scoreAngle);
      ctx.beginPath();
      ctx.arc(needleX, needleY, 6, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 15;
      ctx.fill();
      ctx.shadowBlur = 0;

      // White ring around dot
      ctx.beginPath();
      ctx.arc(needleX, needleY, 8, 0, 2 * Math.PI);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.stroke();

      // Score text
      ctx.fillStyle = color;
      ctx.font = '700 42px Inter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(currentScore), centerX, centerY - 10);

      // "out of 100" text
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 12px Inter';
      ctx.fillText('out of 100', centerX, centerY + 20);

      // Tick labels
      ctx.fillStyle = '#64748b';
      ctx.font = '500 11px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('0', centerX - radius - 5, centerY + 20);
      ctx.fillText('100', centerX + radius + 5, centerY + 20);
      ctx.fillText('50', centerX, centerY - radius - 10);

      if (progress < 1) {
        frame = requestAnimationFrame(draw);
      }
    }

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [score]);

  return (
    <div className="gauge-container">
      <canvas
        ref={canvasRef}
        style={{ width: 260, height: 200 }}
      />
    </div>
  );
}
