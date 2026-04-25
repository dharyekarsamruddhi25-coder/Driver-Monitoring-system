import asyncio
import websockets
import json
import cv2
import mediapipe as mp
import base64
import numpy as np
import pyttsx3
import winsound
import time
import threading


is_speaking = False

def speak_alert(state):
    """Voice alert for critical states: DROWSY and DISTRACTED."""
    global is_speaking
    if is_speaking:
        return
        
    is_speaking = True
    try:
        
        local_engine = pyttsx3.init()
        local_engine.setProperty('rate', 170)
        
        text = ""
        if state == "DISTRACTED":
            text = "Attention! Driver distraction detected. Please keep your eyes on the road."
        elif state == "DROWSY":
            text = "Warning! Driver drowsiness detected. Please take a break immediately."

        if text:
            local_engine.say(text)
            local_engine.runAndWait()
    except Exception as e:
        print(f"Voice Alert Error: {e}")
    finally:
        is_speaking = False


is_beeping = False

def beep_alert(state):
    """Beep alert for secondary states: YAWNING and LOOKING_DOWN."""
    global is_beeping
    if is_beeping:
        return
        
    is_beeping = True
    try:
        if state == "YAWNING":
            # Two short beeps
            winsound.Beep(1000, 200)
            time.sleep(0.1)
            winsound.Beep(1000, 200)
        elif state == "LOOKING_DOWN":
            # One long beep
            winsound.Beep(800, 500)
    finally:
        is_beeping = False


# Thread Wrapper
def speak_thread(state):
    import threading
    if state in ("DROWSY", "DISTRACTED"):
        
        if not is_speaking:
            thread = threading.Thread(target=speak_alert, args=(state,))
            thread.daemon = True
            thread.start()
    else:
        
        if not is_beeping:
            thread = threading.Thread(target=beep_alert, args=(state,))
            thread.daemon = True
            thread.start()


# EAR Calculation
def calculate_ear(eye):

    A = np.linalg.norm(eye[1] - eye[5])
    B = np.linalg.norm(eye[2] - eye[4])
    C = np.linalg.norm(eye[0] - eye[3])

    ear = (A + B) / (2.0 * C)

    return ear


# MAR Calculation
def calculate_mar(mouth):

    A = np.linalg.norm(mouth[1] - mouth[7])
    B = np.linalg.norm(mouth[2] - mouth[6])
    C = np.linalg.norm(mouth[0] - mouth[4])

    mar = (A + B) / (2.0 * C)

    return mar


# Head Pose
def calculate_head_pose(landmarks, frame_w, frame_h):

    nose = landmarks[1]

    nose_x = nose.x * frame_w
    nose_y = nose.y * frame_h

    left_eye = landmarks[33]
    right_eye = landmarks[263]

    left_x = left_eye.x * frame_w
    right_x = right_eye.x * frame_w

    yaw = nose_x - (left_x + right_x) / 2
    pitch = nose_y

    return pitch, yaw


# WebSocket Function
async def send_metrics(websocket):

    print("Client connected ✅")

    from mediapipe.tasks import python
    from mediapipe.tasks.python import vision
    import os
    
    model_path = os.path.join(os.path.dirname(__file__), 'face_landmarker.task')

    base_options = python.BaseOptions(model_asset_path=model_path)
    options = vision.FaceLandmarkerOptions(base_options=base_options, num_faces=1)
    detector = vision.FaceLandmarker.create_from_options(options)

    LEFT_EYE = [33, 160, 158, 133, 153, 144]
    RIGHT_EYE = [362, 385, 387, 263, 373, 380]
    MOUTH = [61, 81, 13, 311, 308, 402, 14, 178]

    cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        print("Camera not opening ❌")
        return

    last_voice_time = 0
    last_state = "AWAKE"

    try:

        while True:

            ret, frame = cap.read()

            if not ret:
                break

            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
            detection_result = detector.detect(mp_image)

            ear = 0.3
            mar = 0.0
            pitch = 0
            yaw = 0
            state = "AWAKE"

            if getattr(detection_result, 'face_landmarks', False) and len(detection_result.face_landmarks) > 0:

                face_landmarks = detection_result.face_landmarks[0]

                h, w, _ = frame.shape

                left_eye = []
                right_eye = []
                mouth = []

                for idx in LEFT_EYE:
                    x = int(face_landmarks[idx].x * w)
                    y = int(face_landmarks[idx].y * h)
                    left_eye.append([x, y])

                for idx in RIGHT_EYE:
                    x = int(face_landmarks[idx].x * w)
                    y = int(face_landmarks[idx].y * h)
                    right_eye.append([x, y])

                for idx in MOUTH:
                    x = int(face_landmarks[idx].x * w)
                    y = int(face_landmarks[idx].y * h)
                    mouth.append([x, y])

                left_eye = np.array(left_eye)
                right_eye = np.array(right_eye)
                mouth = np.array(mouth)

                # EAR
                leftEAR = calculate_ear(left_eye)
                rightEAR = calculate_ear(right_eye)
                ear = (leftEAR + rightEAR) / 2.0

                # MAR
                mar = calculate_mar(mouth)

                # Head Pose
                pitch, yaw = calculate_head_pose(face_landmarks, w, h)

                # STATE DETECTION (PRIORITY BASED)

                if ear < 0.25:
                    state = "DROWSY"

                elif mar > 0.6:
                    state = "YAWNING"

                elif yaw > 40 or yaw < -40:
                    state = "DISTRACTED"

                elif pitch > 300:
                    state = "LOOKING_DOWN"

                else:
                    state = "AWAKE"

            # VOICE ALERT SYSTEM

            current_time = time.time()

            if state != last_state and state != "AWAKE":

                speak_thread(state)
                last_voice_time = current_time

            elif state != "AWAKE" and current_time - last_voice_time > 5:

                speak_thread(state)
                last_voice_time = current_time

            last_state = state


            _, buffer = cv2.imencode(".jpg", frame)

            frame_base64 = base64.b64encode(buffer).decode("utf-8")

            metrics = {
                "ear": float(ear),
                "mar": float(mar),
                "pitch": float(pitch),
                "yaw": float(yaw),
                "state": state,
                "frame": frame_base64
            }

            await websocket.send(json.dumps(metrics))

            await asyncio.sleep(0.05)

    except Exception as e:

        print("WebSocket error:", e)

    finally:

        cap.release()
        print("Client disconnected")


# Server
async def main():

    print("WebSocket server running on ws://localhost:8765 🚀")

    async with websockets.serve(send_metrics, "0.0.0.0", 8765):

        await asyncio.Future()


if __name__ == "__main__":

    asyncio.run(main())