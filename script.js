document.addEventListener('DOMContentLoaded', () => {
  const timeDisplay = document.getElementById('time-display');
  const startBtn = document.getElementById('start-btn');
  const pauseBtn = document.getElementById('pause-btn');
  const resetBtn = document.getElementById('reset-btn');
  const circle = document.querySelector('.progress-ring-circle');
  const appContainer = document.getElementById('app-container');
  const timeInput = document.getElementById('time-input');

  const alarmSound = new Audio('https://assets.mixkit.co/active_storage/sfx/989/989-preview.mp3');

  // SVG Circle calculations for stroke-dashoffset
  const radius = circle.r.baseVal.value;
  const circumference = radius * 2 * Math.PI;

  // Set initial stroke dasharray
  circle.style.strokeDasharray = `${circumference} ${circumference}`;
  circle.style.strokeDashoffset = circumference;

  let defaultTime = 25 * 60; // 25 minutes in seconds
  let timeLeft = defaultTime;
  let timerInterval = null;
  let isRunning = false;

  function setProgress(percent) {
    // offset ranges from 0 (full circle) to circumference (empty circle)
    const offset = circumference - percent * circumference;
    circle.style.strokeDashoffset = offset;
  }

  function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Update SVG progress ring
    const percent = timeLeft / defaultTime;
    setProgress(percent);
  }

  function startTimer() {
    if (isRunning) return;
    
    isRunning = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    appContainer.classList.add('is-running');

    // Ensure smooth linear transition for the stroke while timer is running
    circle.style.transition = 'stroke-dashoffset 1s linear';

    timerInterval = setInterval(() => {
      timeLeft--;
      
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        timeLeft = 0;
        isRunning = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        appContainer.classList.remove('is-running');
        alarmSound.play().catch(e => console.log('Audio play failed:', e));
      }
      
      updateDisplay();
    }, 1000);
  }

  function pauseTimer() {
    if (!isRunning) return;
    
    clearInterval(timerInterval);
    isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    appContainer.classList.remove('is-running');
  }

  function resetTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    let inputMins = parseInt(timeInput.value, 10);
    if (isNaN(inputMins) || inputMins < 1) {
      inputMins = 25;
      timeInput.value = 25;
    }
    defaultTime = inputMins * 60;
    timeLeft = defaultTime;
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    appContainer.classList.remove('is-running');
    
    // Temporarily disable transition to snap back immediately
    circle.style.transition = 'none';
    updateDisplay();
    
    // Force browser reflow to apply the transition=none instantly
    circle.getBoundingClientRect();
    
    // Restore transition in case user starts the timer again
    circle.style.transition = 'stroke-dashoffset 1s linear';
  }

  // Event Listeners
  startBtn.addEventListener('click', startTimer);
  pauseBtn.addEventListener('click', pauseTimer);
  resetBtn.addEventListener('click', resetTimer);

  timeInput.addEventListener('change', () => {
    if (!isRunning) {
      resetTimer();
    }
  });

  // Initial Setup
  circle.style.transition = 'none';
  updateDisplay();
  circle.getBoundingClientRect();
  circle.style.transition = 'stroke-dashoffset 1s linear';
});
