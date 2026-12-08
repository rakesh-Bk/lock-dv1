export const MemoryGame = {
  isActive: false,
  onSuccess: null,
  
  // Game configuration
  numColors: 4,
  sequenceLength: 4,
  circles: [],
  sequence: [],
  playerSequence: [],
  gameState: 'showing', // 'showing', 'waiting', 'wrong-feedback'
  showIndex: 0,
  showTimer: 0,
  flashDuration: 500, // ms
  flashGap: 200, // ms between flashes
  circleRadius: 24,
  centerX: 160,
  centerY: 115,
  spacing: 65,
  wrongFeedbackTimer: 0,
  
  // Colors for the 4 circles
  colors: [
    { name: 'red', fill: '#EF4444', glow: '#F87171' },
    { name: 'blue', fill: '#3B82F6', glow: '#60A5FA' },
    { name: 'green', fill: '#10B981', glow: '#34D399' },
    { name: 'yellow', fill: '#FBBF24', glow: '#FCD34D' }
  ],

  resetGame() {
    this.circles = [];
    this.sequence = [];
    this.playerSequence = [];
    this.gameState = 'showing';
    this.showIndex = 0;
    this.showTimer = 0;
    
    // Create 4 circles in a 2x2 grid - more compact
    const positions = [
      { x: this.centerX - this.spacing / 2, y: this.centerY - this.spacing / 2 }, // top-left
      { x: this.centerX + this.spacing / 2, y: this.centerY - this.spacing / 2 }, // top-right
      { x: this.centerX - this.spacing / 2, y: this.centerY + this.spacing / 2 }, // bottom-left
      { x: this.centerX + this.spacing / 2, y: this.centerY + this.spacing / 2 }  // bottom-right
    ];
    
    // Shuffle colors and assign to positions
    const shuffledColors = [...this.colors].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < this.numColors; i++) {
      this.circles.push({
        ...positions[i],
        color: shuffledColors[i],
        isFlashing: false,
        flashTimer: 0
      });
    }
    
    // Generate random sequence of 4
    for (let i = 0; i < this.sequenceLength; i++) {
      this.sequence.push(Math.floor(Math.random() * this.numColors));
    }
  },

  start(onSuccessCallback) {
    this.isActive = true;
    this.onSuccess = onSuccessCallback;
    this.resetGame();
  },

  stop() {
    this.isActive = false;
    this.onSuccess = null;
    this.circles = [];
    this.sequence = [];
    this.playerSequence = [];
  },

  // Check if a point is inside a circle
  isPointInCircle(px, py, circle) {
    const dx = px - circle.x;
    const dy = py - circle.y;
    return Math.hypot(dx, dy) <= this.circleRadius;
  },

  // Get index of circle at position (or -1 if none)
  getCircleAt(px, py) {
    for (let i = 0; i < this.circles.length; i++) {
      if (this.isPointInCircle(px, py, this.circles[i])) {
        return i;
      }
    }
    return -1;
  },

  // Flash a circle with white outline
  flashCircle(index) {
    if (index >= 0 && index < this.circles.length) {
      this.circles[index].isFlashing = true;
      this.circles[index].flashTimer = this.flashDuration;
    }
  },

  evaluate(keypoints) {
    if (!this.isActive) return;
    
    const dt = 100; // approximate frame time for timers
    
    // Update flash timers
    for (const circle of this.circles) {
      if (circle.flashTimer > 0) {
        circle.flashTimer -= dt;
        if (circle.flashTimer <= 0) {
          circle.isFlashing = false;
        }
      }
    }
    
    if (this.gameState === 'showing') {
      this.showTimer += dt;
      
      if (this.showIndex === 0 && this.showTimer >= 800) {
        // Start showing sequence after initial delay
        this.flashCircle(this.sequence[0]);
        this.showTimer = 0;
        this.showIndex = 1;
      } else if (this.showIndex > 0 && this.showIndex < this.sequence.length) {
        if (this.showTimer >= this.flashGap + this.flashDuration) {
          this.flashCircle(this.sequence[this.showIndex]);
          this.showTimer = 0;
          this.showIndex++;
        }
      } else if (this.showIndex >= this.sequence.length && this.showTimer >= this.flashGap + this.flashDuration) {
        // Finished showing sequence, wait for player input
        this.gameState = 'waiting';
        this.playerSequence = [];
      }
    } else if (this.gameState === 'wrong-feedback') {
      this.wrongFeedbackTimer -= dt;
      if (this.wrongFeedbackTimer <= 0) {
        // Reset and show sequence again
        this.gameState = 'showing';
        this.showIndex = 0;
        this.showTimer = 0;
      }
    } else if (this.gameState === 'waiting') {
      if (keypoints && keypoints.length >= 21) {
        // Use index finger tip (keypoint 8) for pointing
        const indexTip = keypoints[8];
        const thumbTip = keypoints[4];
        
        // Check for pinch (thumb + index) as "tap/hold" gesture
        const pinchDistance = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y);
        const isPinching = pinchDistance < 25;
        
        if (isPinching) {
          const circleIndex = this.getCircleAt(indexTip.x, indexTip.y);
          
          if (circleIndex >= 0) {
            // Visual feedback
            this.circles[circleIndex].isFlashing = true;
            this.circles[circleIndex].flashTimer = 150;
            
            // Add to player sequence if not already added for this press
            if (!this.circles[circleIndex].wasHeld) {
              this.circles[circleIndex].wasHeld = true;
              this.playerSequence.push(circleIndex);
              
              // Check if sequence matches so far
              const currentIndex = this.playerSequence.length - 1;
              if (this.playerSequence[currentIndex] !== this.sequence[currentIndex]) {
                // Wrong! Show feedback, then reset and show sequence again
                this.gameState = 'wrong-feedback';
                this.wrongFeedbackTimer = 1000; // Show "Wrong!" for 1 second
                this.playerSequence = [];
                // Reset wasHeld flags
                for (const c of this.circles) c.wasHeld = false;
              } else if (this.playerSequence.length === this.sequence.length) {
                // Complete correct sequence!
                if (this.onSuccess) this.onSuccess();
                this.stop();
                return;
              }
            }
          } else {
            // Not on a circle, reset held flags
            for (const c of this.circles) c.wasHeld = false;
          }
        } else {
          // Not pinching, reset held flags
          for (const c of this.circles) c.wasHeld = false;
        }
      }
    }
  },

  // Draw text without mirror transform (call this with normal canvas transform)
  drawUI(ctx) {
    if (!this.isActive) return;
    
    ctx.save();
    // Reset any transforms to draw text normally (non-mirrored)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    
    const dpr = window.devicePixelRatio || 1;
    const canvasWidth = 320 * dpr;
    const canvasHeight = 240 * dpr;
    
    // Scale for DPR
    ctx.scale(dpr, dpr);
    
    // Draw instruction text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    
    if (this.gameState === 'showing') {
      ctx.fillText('Watch the sequence...', 160, 10);
    } else if (this.gameState === 'waiting') {
      ctx.fillText(`Repeat the sequence (${this.playerSequence.length}/4)`, 160, 10);
      
      // Show hint
      ctx.font = '12px sans-serif';
      ctx.fillStyle = '#CCCCCC';
      ctx.fillText('Pinch on circles in order', 160, 225);
    } else if (this.gameState === 'wrong-feedback') {
      ctx.fillStyle = '#EF4444';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('Wrong! Try again', 160, 10);
      
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '14px sans-serif';
      ctx.fillText('Watch the sequence...', 160, 40);
    }
    

    
    // Draw player progress checkmarks
    if (this.gameState === 'waiting' && this.playerSequence.length > 0) {
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      for (let i = 0; i < this.circles.length; i++) {
        const circle = this.circles[i];
        const lastIndex = this.playerSequence.length - 1;
        if (this.playerSequence[lastIndex] === i) {
          const mirroredX = 320 - circle.x;
          ctx.fillStyle = '#10B981';
          ctx.fillText('✓', mirroredX, circle.y);
        }
      }
    }
    
    ctx.restore();
  },

  draw(ctx) {
    if (!this.isActive) return;
    
    // ctx here has the mirror transform applied (scale(-1,1), translate(-320,0))
    // Draw circles with the mirrored transform so they align with mirrored camera
    
    // Draw the 4 circles
    for (let i = 0; i < this.circles.length; i++) {
      const circle = this.circles[i];
      
      // Draw base circle
      ctx.fillStyle = circle.color.fill;
      ctx.beginPath();
      ctx.arc(circle.x, circle.y, this.circleRadius, 0, Math.PI * 2);
      ctx.fill();
      
      // Draw white outline when flashing
      if (circle.isFlashing) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(circle.x, circle.y, this.circleRadius + 2, 0, Math.PI * 2);
        ctx.stroke();
        
        // Add glow effect
        ctx.strokeStyle = circle.color.glow;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(circle.x, circle.y, this.circleRadius + 6, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Subtle border
        ctx.strokeStyle = '#00000040';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(circle.x, circle.y, this.circleRadius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
};