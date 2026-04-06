let shakeCount = 0;
let lastShakeTime = 0;
let triggered = false;

const alarm = document.getElementById("alarm");

// 📸 Start camera
navigator.mediaDevices.getUserMedia({ video: true })
.then(stream => {
    document.getElementById("camera").srcObject = stream;
})
.catch(err => {
    console.log("Camera access denied", err);
});

// 🔥 Enable motion sensors (important for mobile)
function enableSensors() {
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
        DeviceMotionEvent.requestPermission()
            .then(response => {
                if (response === 'granted') {
                    alert("Sensors enabled!");
                }
            })
            .catch(console.error);
    } else {
        alert("No permission needed on this device");
    }
}

// 🔥 Emergency trigger (single function)
function triggerEmergency() {
    if (triggered) return;

    triggered = true;

    document.body.style.background = "red";
    document.getElementById("status").innerText =
        "🚨 EMERGENCY TRIGGERED";

    alarm.play().catch(() => {
        console.log("Click screen to enable sound");
    });

    captureImage();

    fetch('/trigger', { method: 'POST' });
}

// ⌨️ Laptop fallback
document.addEventListener("keydown", function(e) {
    if (e.key === "s" || e.key === "S") {
        shakeCount++;

        document.getElementById("status").innerText =
            "Simulated Shake Count: " + shakeCount;

        if (shakeCount >= 5) {
            triggerEmergency();
        }
    }
});

// 📸 Capture image
function captureImage() {
    const video = document.getElementById("camera");
    const canvas = document.getElementById("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL("image/png");

    fetch('/upload_image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageData })
    });
}

// 📱 Shake detection
window.addEventListener("devicemotion", function(event) {
    if (triggered) return;

    let acc = event.accelerationIncludingGravity;

    if (!acc) return;

    let total = Math.sqrt(acc.x*acc.x + acc.y*acc.y + acc.z*acc.z);

    if (total > 15) {
        let now = new Date().getTime();

        if (now - lastShakeTime > 500) {
            shakeCount++;
            lastShakeTime = now;

            document.getElementById("status").innerText =
                "Shake Count: " + shakeCount;
        }

        if (shakeCount >= 5) {
            triggerEmergency();
        }
    }
});