// Enhanced Windows 11 functionality
document.addEventListener('DOMContentLoaded', function() {
    // Add ripple effect to buttons
    const buttons = document.querySelectorAll('.start-button, .taskbar-app, .calc-btn, .toolbar-btn, .app-tile, .window-control');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
    
    // Add ripple animation to CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(2);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Enhanced keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            // Close start menu with Escape
            const startMenu = document.getElementById('startMenu');
            if (startMenu.classList.contains('show')) {
                startMenu.classList.remove('show');
            }
        }
        
        if (e.key === 'F11') {
            e.preventDefault();
            // Toggle fullscreen for active window
            const activeWindow = document.querySelector('.window.active');
            if (activeWindow) {
                activeWindow.classList.toggle('maximized');
            }
        }
    });
    
    console.log('Windows 11 interface enhanced with smooth animations and interactions!');
});

// Windows 11 JavaScript functionality
let currentCalc = '0';
let calcOperator = null;
let calcPrevious = null;
let isNewNumber = true;

// Initialize the system
document.addEventListener('DOMContentLoaded', function() {
    initializeSystem();
    setupEventListeners();
    updateDateTime();
    setInterval(updateDateTime, 1000);
});

function initializeSystem() {
    // Show File Explorer by default
    showWindow('fileExplorer');
    
    // Position windows
    positionWindows();
}

function setupEventListeners() {
    // Start button
    const startButton = document.getElementById('startButton');
    const startMenu = document.getElementById('startMenu');
    
    startButton.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleStartMenu();
    });
    
    // Close start menu when clicking outside
    document.addEventListener('click', function(e) {
        if (!startMenu.contains(e.target) && !startButton.contains(e.target)) {
            startMenu.classList.remove('show');
        }
    });
    
    // Taskbar app clicks
    document.querySelectorAll('.taskbar-app').forEach(app => {
        app.addEventListener('click', function() {
            const appName = this.dataset.app;
            toggleWindow(appName);
        });
    });
    
    // Start menu app tiles
    document.querySelectorAll('.app-tile').forEach(tile => {
        tile.addEventListener('click', function() {
            const appName = this.dataset.app;
            showWindow(appName);
            document.getElementById('startMenu').classList.remove('show');
        });
    });
    
    // Window controls
    setupWindowControls();
    
    // Window dragging
    setupWindowDragging();
    
    // Sidebar items
    setupSidebarItems();
}

function toggleStartMenu() {
    const startMenu = document.getElementById('startMenu');
    startMenu.classList.toggle('show');
}

function showWindow(appName) {
    // Hide all windows
    document.querySelectorAll('.window').forEach(window => {
        window.classList.remove('active');
    });
    
    // Remove active class from all taskbar apps
    document.querySelectorAll('.taskbar-app').forEach(app => {
        app.classList.remove('active');
    });
    
    // Show the selected window
    const windowId = getWindowId(appName);
    const window = document.getElementById(windowId);
    if (window) {
        window.classList.add('active');
        
        // Activate taskbar app
        const taskbarApp = document.querySelector(`[data-app="${appName}"]`);
        if (taskbarApp) {
            taskbarApp.classList.add('active');
        }
    }
}

function toggleWindow(appName) {
    const windowId = getWindowId(appName);
    const window = document.getElementById(windowId);
    const taskbarApp = document.querySelector(`[data-app="${appName}"]`);
    
    if (window.classList.contains('active')) {
        // Hide window
        window.classList.remove('active');
        taskbarApp.classList.remove('active');
    } else {
        // Show window
        showWindow(appName);
    }
}

function getWindowId(appName) {
    const windowMap = {
        'fileExplorer': 'fileExplorerWindow',
        'calculator': 'calculatorWindow',
        'notepad': 'notepadWindow'
    };
    return windowMap[appName] || appName + 'Window';
}

function setupWindowControls() {
    document.querySelectorAll('.window-control').forEach(control => {
        control.addEventListener('click', function(e) {
            e.stopPropagation();
            const window = this.closest('.window');
            const action = this.classList.contains('close') ? 'close' :
                          this.classList.contains('minimize') ? 'minimize' :
                          this.classList.contains('maximize') ? 'maximize' : null;
            
            if (action === 'close') {
                window.classList.remove('active');
                // Remove active class from corresponding taskbar app
                const appName = window.dataset.app;
                const taskbarApp = document.querySelector(`[data-app="${appName}"]`);
                if (taskbarApp) {
                    taskbarApp.classList.remove('active');
                }
            } else if (action === 'minimize') {
                window.style.display = 'none';
            } else if (action === 'maximize') {
                if (window.style.width === '100vw') {
                    // Restore
                    window.style.width = '';
                    window.style.height = '';
                    window.style.top = '';
                    window.style.left = '';
                } else {
                    // Maximize
                    window.style.width = '100vw';
                    window.style.height = 'calc(100vh - 48px)';
                    window.style.top = '0';
                    window.style.left = '0';
                }
            }
        });
    });
}

function setupWindowDragging() {
    let isDragging = false;
    let currentWindow = null;
    let offsetX, offsetY;
    
    document.querySelectorAll('.window-header').forEach(header => {
        header.addEventListener('mousedown', function(e) {
            if (e.target.classList.contains('window-control')) return;
            
            isDragging = true;
            currentWindow = this.closest('.window');
            const rect = currentWindow.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
            
            currentWindow.style.zIndex = '1000';
            
            // Bring window to front
            document.querySelectorAll('.window').forEach(w => {
                w.style.zIndex = '100';
            });
            currentWindow.style.zIndex = '1000';
        });
    });
    
    document.addEventListener('mousemove', function(e) {
        if (!isDragging || !currentWindow) return;
        
        const x = e.clientX - offsetX;
        const y = e.clientY - offsetY;
        
        currentWindow.style.left = x + 'px';
        currentWindow.style.top = y + 'px';
    });
    
    document.addEventListener('mouseup', function() {
        if (isDragging && currentWindow) {
            currentWindow.style.zIndex = '100';
        }
        isDragging = false;
        currentWindow = null;
    });
}

function setupSidebarItems() {
    document.querySelectorAll('.sidebar-item').forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all items
            document.querySelectorAll('.sidebar-item').forEach(i => {
                i.classList.remove('active');
            });
            
            // Add active class to clicked item
            this.classList.add('active');
            
            // Update address bar
            const addressBar = this.closest('.window').querySelector('.address-bar span');
            if (addressBar) {
                addressBar.textContent = this.textContent;
            }
        });
    });
}

function positionWindows() {
    const windows = [
        { id: 'fileExplorerWindow', top: 50, left: 100 },
        { id: 'calculatorWindow', top: 100, right: 150 },
        { id: 'notepadWindow', top: 150, left: 200 }
    ];
    
    windows.forEach(window => {
        const element = document.getElementById(window.id);
        if (element) {
            if (window.top) element.style.top = window.top + 'px';
            if (window.left) element.style.left = window.left + 'px';
            if (window.right) element.style.right = window.right + 'px';
        }
    });
}

function updateDateTime() {
    const now = new Date();
    const timeElement = document.getElementById('time');
    const dateElement = document.getElementById('date');
    
    if (timeElement) {
        timeElement.textContent = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    if (dateElement) {
        dateElement.textContent = now.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    }
}

// Calculator functions
function appendToCalc(value) {
    const display = document.getElementById('calcDisplay');
    
    if (isNewNumber) {
        currentCalc = value;
        isNewNumber = false;
    } else {
        currentCalc += value;
    }
    
    display.textContent = currentCalc;
}

function clearCalc() {
    currentCalc = '0';
    calcOperator = null;
    calcPrevious = null;
    isNewNumber = true;
    document.getElementById('calcDisplay').textContent = currentCalc;
}

function backspaceCalc() {
    if (currentCalc.length > 1) {
        currentCalc = currentCalc.slice(0, -1);
    } else {
        currentCalc = '0';
        isNewNumber = true;
    }
    document.getElementById('calcDisplay').textContent = currentCalc;
}

function calculateResult() {
    try {
        // Simple evaluation (in a real app, you'd want a proper parser)
        const result = eval(currentCalc);
        currentCalc = result.toString();
        document.getElementById('calcDisplay').textContent = currentCalc;
        isNewNumber = true;
    } catch (error) {
        document.getElementById('calcDisplay').textContent = 'Error';
        currentCalc = '0';
        isNewNumber = true;
        setTimeout(() => {
            document.getElementById('calcDisplay').textContent = '0';
        }, 1500);
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Windows key to open start menu
    if (e.key === 'Meta' || e.key === 'Super') {
        e.preventDefault();
        toggleStartMenu();
    }
    
    // Alt + Tab to switch between windows
    if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        switchToNextWindow();
    }
    
    // Escape to close start menu
    if (e.key === 'Escape') {
        document.getElementById('startMenu').classList.remove('show');
    }
});

function switchToNextWindow() {
    const activeWindows = document.querySelectorAll('.window.active');
    if (activeWindows.length === 0) return;
    
    let currentIndex = 0;
    activeWindows.forEach((window, index) => {
        if (window.style.zIndex === '1000') {
            currentIndex = index;
        }
    });
    
    const nextIndex = (currentIndex + 1) % activeWindows.length;
    
    // Reset all z-indexes
    activeWindows.forEach(window => {
        window.style.zIndex = '100';
    });
    
    // Bring next window to front
    activeWindows[nextIndex].style.zIndex = '1000';
}

// Add some visual enhancements
function addVisualEffects() {
    // Add hover effects to buttons
    document.querySelectorAll('button').forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-1px)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Add click animations
    document.querySelectorAll('.app-tile, .taskbar-app').forEach(element => {
        element.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 100);
        });
    });
}

// Initialize visual effects
setTimeout(addVisualEffects, 100);