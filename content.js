(function() {
  // 1. CREATE THE WIDGET HTML
  const widgetHTML = `
    <div id="draggable-widget">
      <div id="widget-header">
        <span id="widget-title">Control Panel</span>
        <button id="minimize-btn" title="Minimize">_</button>
      </div>
      <div id="widget-body">
        <button id="start-btn" class="widget-btn">Start</button>
        <button id="stop-btn" class="widget-btn">Stop</button>
      </div>
    </div>
  `;

  // 2. INJECT THE WIDGET INTO THE PAGE
  document.body.insertAdjacentHTML('beforeend', widgetHTML);

  // 3. GET REFERENCES TO THE WIDGET ELEMENTS
  const widget = document.getElementById('draggable-widget');
  const header = document.getElementById('widget-header');
  const body = document.getElementById('widget-body');
  const minimizeBtn = document.getElementById('minimize-btn');
  const startBtn = document.getElementById('start-btn');
  const stopBtn = document.getElementById('stop-btn');

  // 4. ADD FUNCTIONALITY

  // --- Minimize/Restore Functionality ---
  minimizeBtn.addEventListener('click', () => {
    widget.classList.toggle('minimized');
    const isMinimized = widget.classList.contains('minimized');
    if (isMinimized) {
      minimizeBtn.textContent = '+';
      minimizeBtn.title = 'Restore';
    } else {
      minimizeBtn.textContent = '_';
      minimizeBtn.title = 'Minimize';
    }
  });

  // --- Button Click Functionality ---
  startBtn.addEventListener('click', () => {
    console.log('Start button clicked!');
    
    chrome.runtime.sendMessage({ action: "start"});
    alert('Start Action Triggered!');
});

stopBtn.addEventListener('click', () => {
    console.log('Stop button clicked!');
    
    chrome.runtime.sendMessage({ action: "stop"});
    alert('Stop Action Triggered!');
  });

  // --- Drag and Drop Functionality ---
  let isDragging = false;
  let offsetX, offsetY;

  header.addEventListener('mousedown', (e) => {
    isDragging = true;
    
    // Calculate the offset from the top-left corner of the widget
    // to where the mouse was clicked.
    offsetX = e.clientX - widget.offsetLeft;
    offsetY = e.clientY - widget.offsetTop;
    
    // Add a class to indicate dragging (optional, for styling)
    widget.style.opacity = '0.8';

    // Prevent default browser behavior like text selection
    e.preventDefault();
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    
    // Calculate the new position of the widget
    const newX = e.clientX - offsetX;
    const newY = e.clientY - offsetY;
    
    widget.style.left = `${newX}px`;
    widget.style.top = `${newY}px`;
  });
  
  document.addEventListener('mouseup', () => {
    isDragging = false;
    widget.style.opacity = '1';
  });

})();

