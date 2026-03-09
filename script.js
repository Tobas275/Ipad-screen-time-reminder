let timerInterval;
let totalSeconds = 0;
let isRunning = false;
let lastReminderMinute = 0;
let screenOffTime = 0;
let screenOffInterval;

function updateDisplay() {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
    document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
    document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');
}

function startTimer() {
    if (!isRunning) {
        isRunning = true;
        document.getElementById('status-text').textContent = '正在计时...';
        
        timerInterval = setInterval(() => {
            totalSeconds++;
            updateDisplay();
            checkReminders();
        }, 1000);
    }
}

function pauseTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    document.getElementById('status-text').textContent = '已暂停';
}

function resetTimer() {
    pauseTimer();
    totalSeconds = 0;
    lastReminderMinute = 0;
    updateDisplay();
    document.getElementById('status-text').textContent = '已重置';
    addNotification('计时器已重置');
}

function checkReminders() {
    const totalMinutes = Math.floor(totalSeconds / 60);
    
    if (totalMinutes > 0 && totalMinutes % 30 === 0 && totalMinutes !== lastReminderMinute) {
        lastReminderMinute = totalMinutes;
        showReminder(totalMinutes);
    }
}

function showReminder(minutes) {
    let message = '';
    
    if (minutes === 30) {
        message = '您已经看屏幕半小时了，请考虑休息眼睛';
    } else if (minutes === 60) {
        message = '您已经累计看了一小时了，请注意休息';
    } else if (minutes === 90) {
        message = '您已经看屏幕一个半小时了，建议起身活动';
    } else if (minutes === 120) {
        message = '您已经累计看了两小时了，请注意保护眼睛';
    } else {
        message = `您已经看屏幕 ${Math.floor(minutes / 60)} 小时 ${minutes % 60} 分钟了，建议休息`;
    }
    
    document.getElementById('reminder-message').textContent = message;
    document.getElementById('reminder-modal').style.display = 'flex';
    addNotification(message);
}

function addNotification(message) {
    const notificationList = document.getElementById('notification-list');
    const notificationItem = document.createElement('div');
    notificationItem.className = 'notification-item';
    
    const time = new Date().toLocaleTimeString();
    notificationItem.textContent = `${time}: ${message}`;
    
    notificationList.insertBefore(notificationItem, notificationList.firstChild);
    
    // 限制通知数量
    if (notificationList.children.length > 10) {
        notificationList.removeChild(notificationList.lastChild);
    }
}

function handleScreenOn() {
    clearInterval(screenOffInterval);
    
    if (screenOffTime >= 5 * 60) {
        // 屏幕关闭超过5分钟，重置计时器
        resetTimer();
        addNotification('屏幕已关闭超过5分钟，计时器已重置');
    } else if (screenOffTime > 0) {
        // 屏幕关闭不超过5分钟，继续计时
        addNotification(`屏幕已开启，继续计时（之前已关闭 ${Math.floor(screenOffTime / 60)} 分 ${screenOffTime % 60} 秒）`);
    }
    
    screenOffTime = 0;
    startTimer();
    addNotification('屏幕已开启，开始计时');
}

function handleScreenOff() {
    pauseTimer();
    addNotification('屏幕已关闭，计时暂停');
    
    screenOffTime = 0;
    screenOffInterval = setInterval(() => {
        screenOffTime++;
    }, 1000);
}

// 监听屏幕状态变化
document.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'visible') {
        handleScreenOn();
    } else {
        handleScreenOff();
    }
});

// 提醒弹窗关闭按钮
document.getElementById('dismiss-reminder').addEventListener('click', function() {
    document.getElementById('reminder-modal').style.display = 'none';
});

// 初始化显示
updateDisplay();

// 处理iPad特定的触摸事件，增强用户体验
document.querySelectorAll('button').forEach(button => {
    button.addEventListener('touchstart', function() {
        this.style.transform = 'scale(0.95)';
    });
    
    button.addEventListener('touchend', function() {
        this.style.transform = 'scale(1)';
    });
});

// 初始启动时开始计时
window.addEventListener('load', function() {
    startTimer();
    addNotification('应用已启动，开始计时');
});