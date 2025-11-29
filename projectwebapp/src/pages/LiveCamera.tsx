import React, { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import * as tf from '@tensorflow/tfjs';

const FEEDBACKS = [
  { min: 90, text: "Excellent! Perfect pose." },
  { min: 75, text: "Good progress, minor tweaks needed" },
  { min: 50, text: "Practice!" },
  { min: 0, text: "Keep trying!" },
];

function getFeedback(score) {
  for (const f of FEEDBACKS) {
    if (score >= f.min) return f.text;
  }
  return "";
}

function drawLandmarks(ctx, landmarks) {
  ctx.save();
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.strokeStyle = "#22c55e";
  ctx.lineWidth = 4;
  ctx.fillStyle = "#22c55e";
  const connections = [
    [11, 13], [13, 15], [12, 14], [14, 16],
    [11, 12], [23, 24], [11, 23], [12, 24],
    [23, 25], [25, 27], [24, 26], [26, 28],
    [27, 31], [28, 32],
  ];
  for (const [a, b] of connections) {
    if (landmarks[a] && landmarks[b]) {
      ctx.beginPath();
      ctx.moveTo(landmarks[a].x * ctx.canvas.width, landmarks[a].y * ctx.canvas.height);
      ctx.lineTo(landmarks[b].x * ctx.canvas.width, landmarks[b].y * ctx.canvas.height);
      ctx.stroke();
    }
  }
  for (const lm of landmarks) {
    ctx.beginPath();
    ctx.arc(lm.x * ctx.canvas.width, lm.y * ctx.canvas.height, 8, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.restore();
}

function scoreTadasana(landmarks) {
  if (!landmarks || landmarks.length < 33) return 0;
  // Indices for keypoints
  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftHip = landmarks[23];
  const rightHip = landmarks[24];
  const leftAnkle = landmarks[27];
  const rightAnkle = landmarks[28];
  const nose = landmarks[0];

  let score = 100;

  // Shoulders and hips should be level (y difference small)
  if (Math.abs(leftShoulder.y - rightShoulder.y) > 0.05) score -= 15;
  if (Math.abs(leftHip.y - rightHip.y) > 0.05) score -= 15;

  // Ankles should be close in y (feet together)
  if (Math.abs(leftAnkle.y - rightAnkle.y) > 0.07) score -= 10;

  // Body should be vertical (nose, mid-shoulder, mid-hip, mid-ankle x should align)
  const midShoulderX = (leftShoulder.x + rightShoulder.x) / 2;
  const midHipX = (leftHip.x + rightHip.x) / 2;
  const midAnkleX = (leftAnkle.x + rightAnkle.x) / 2;
  if (Math.abs(nose.x - midShoulderX) > 0.05) score -= 10;
  if (Math.abs(midShoulderX - midHipX) > 0.05) score -= 10;
  if (Math.abs(midHipX - midAnkleX) > 0.05) score -= 10;

  // All keypoints should be visible
  const keypoints = [leftShoulder, rightShoulder, leftHip, rightHip, leftAnkle, rightAnkle, nose];
  if (keypoints.some(kp => kp.visibility !== undefined && kp.visibility < 0.5)) score -= 10;

  return Math.max(0, Math.round(score));
}

const LiveCamera = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [model, setModel] = useState(null);
  const [scaler, setScaler] = useState(null);

  // Load model and scaler on mount
  useEffect(() => {
    async function loadModelAndScaler() {
      try {
        const loadedModel = await tf.loadLayersModel('/model/model.json');
        setModel(loadedModel);
        const scalerRes = await fetch('/model/scaler.json');
        setScaler(await scalerRes.json());
      } catch (e) {
        // Model or scaler not found, fallback to heuristic scoring
        setModel(null);
        setScaler(null);
      }
    }
    loadModelAndScaler();
  }, []);

  // Helper: Normalize landmarks using scaler
  function normalizeLandmarks(landmarks, scaler) {
    if (!scaler) return landmarks.flatMap(lm => [lm.x, lm.y, lm.z || 0]);
    const arr = landmarks.flatMap(lm => [lm.x, lm.y, lm.z || 0]);
    return arr.map((v, i) => (v - scaler.mean[i]) / scaler.std[i]);
  }

  useEffect(() => {
    let stream = null;
    let animationId;
    let pose;

    async function setupCamera() {
      setLoading(true);
      setError("");
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setLoading(false);
      } catch (e) {
        setError("Unable to access camera. Please allow camera permissions.");
        setLoading(false);
      }
    }

    if (playing) {
      setupCamera();
      pose = new window.Pose({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
      });
      pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        enableSegmentation: false,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      pose.onResults(async (results) => {
        if (canvasRef.current && results.poseLandmarks) {
          const ctx = canvasRef.current.getContext("2d");
          if (ctx) drawLandmarks(ctx, results.poseLandmarks);
          let s = 0;
          if (model && scaler) {
            // Real model prediction
            const input = normalizeLandmarks(results.poseLandmarks, scaler);
            const tensor = tf.tensor([input]);
            const prediction = await model.predict(tensor).data();
            s = Math.round(prediction[0] * 100); // Assuming output is [0,1]
            tensor.dispose();
          } else {
            // Fallback to heuristic
            s = scoreTadasana(results.poseLandmarks);
          }
          setScore(s);
          setFeedback(getFeedback(s));
        }
      });

      const detect = async () => {
        if (!videoRef.current) return;
        if (videoRef.current.readyState >= 2) {
          await pose.send({ image: videoRef.current });
        }
        if (playing) animationId = requestAnimationFrame(detect);
      };
      detect();
    }
    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      }
      setScore(null);
      setFeedback("");
    };
  }, [playing, model, scaler]);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Gradient Banner */}
      <div className="w-full py-6 px-4 text-white font-bold text-2xl shadow bg-gradient-to-r from-blue-600 to-purple-500 flex items-center justify-between relative">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-green-400 rounded-full flex items-center justify-center">
            <svg width="28" height="28" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M8 12l2 2 4-4" /></svg>
          </div>
          <div className="flex flex-col">
            <span>Real-time Analysis</span>
            <span className="text-base font-normal text-blue-100">{feedback}</span>
          </div>
        </div>
        <button className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center absolute right-4 top-1/2 -translate-y-1/2">
          <svg width="20" height="20" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
        </button>
      </div>

      {/* Camera + Canvas */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        <div className="relative w-full max-w-md aspect-[3/4] bg-black rounded-xl overflow-hidden shadow-lg mt-6">
          <video
            ref={videoRef}
            className="absolute w-full h-full object-cover"
            playsInline
            muted
            style={{ display: playing ? "block" : "none" }}
          />
          <canvas
            ref={canvasRef}
            width={360}
            height={480}
            className="absolute w-full h-full pointer-events-none"
            style={{ zIndex: 2 }}
          />
          {!playing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-60 z-10">
              <motion.button
                whileTap={{ scale: 0.95 }}
                className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-8 rounded-full text-lg shadow-lg"
                onClick={() => setPlaying(true)}
              >
                ▶ Play
              </motion.button>
            </div>
          )}
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-60 z-20">
              <div className="text-white text-lg font-semibold">Loading camera...</div>
            </div>
          )}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70 z-30">
              <div className="text-red-400 text-lg font-semibold">{error}</div>
            </div>
          )}
        </div>

        {/* Score Display */}
        {score !== null && (
          <motion.div className="absolute right-6 top-1/2 transform -translate-y-1/2 z-20 bg-orange-500 rounded-2xl px-6 py-8 text-center shadow-lg" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }}>
            <div className="text-white font-bold text-lg mb-1">Pose Score</div>
            <div className="text-white font-bold text-4xl">{score}%</div>
            {feedback && (
              <div className="mt-4 text-white text-lg font-semibold bg-orange-400 bg-opacity-80 rounded-xl px-4 py-2 shadow">
                {feedback}
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="w-full py-4 flex items-center justify-center gap-4 border-t bg-white shadow-inner">
        <button
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-4 px-7 rounded-full shadow text-2xl"
          onClick={() => setPlaying(false)}
          disabled={!playing}
        >
          &#9632;
        </button>
        <button
          className="bg-orange-500 hover:bg-orange-600 text-white font-semibold py-4 px-7 rounded-full shadow text-2xl"
          onClick={() => {
            setScore(null);
            setFeedback("");
            setPlaying(false);
            setTimeout(() => setPlaying(true), 200);
          }}
          disabled={!playing}
        >
          &#8635;
        </button>
      </div>
    </div>
  );
};

export default LiveCamera;