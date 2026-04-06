from flask import Flask, request, jsonify, render_template
import datetime
import base64
import os

app = Flask(__name__)

# Folder for images
IMAGE_FOLDER = "captured_images"
os.makedirs(IMAGE_FOLDER, exist_ok=True)

@app.route('/')
def home():
    return render_template("index.html")

@app.route('/trigger', methods=['POST'])
def trigger():
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    with open("emergency_logs.txt", "a") as f:
        f.write(f"[{timestamp}] EMERGENCY TRIGGERED\n")

    print("🚨 EMERGENCY TRIGGERED!")

    return jsonify({"status": "success"})

@app.route('/upload_image', methods=['POST'])
def upload_image():
    data = request.json['image']

    img_data = base64.b64decode(data.split(',')[1])

    filename = datetime.datetime.now().strftime("%Y%m%d_%H%M%S") + ".png"
    filepath = os.path.join(IMAGE_FOLDER, filename)

    with open(filepath, "wb") as f:
        f.write(img_data)

    print(f"📸 Image saved: {filename}")

    return jsonify({"status": "saved"})


if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)