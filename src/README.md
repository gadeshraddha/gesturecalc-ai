# 🖐️ GestureMath AI

A futuristic, AI-powered hand gesture math learning tool that runs entirely in the browser. Built to make learning basic arithmetic interactive and fun for kids using computer vision.

![Status](https://img.shields.io/badge/Status-Production%20Ready-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🌟 Features

- **Real-time Hand Tracking:** Uses MediaPipe Hands to detect and track both hands simultaneously at 30+ FPS.
- **Gesture-Based Input:** No keyboards or mice required. Users input numbers and operators using natural hand gestures.
- **Multi-Digit Support:** Build complex numbers digit-by-digit using a "Builder/Boss" hand interaction model.
- **Futuristic UI:** Holographic, glassmorphism-inspired interface with neon glowing effects and smooth micro-interactions.
- **Privacy-First:** 100% client-side processing. No video data is ever sent to a server.
- **Fallback Controls:** Fully accessible via mouse and keyboard for users without webcams.

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite
- **Computer Vision:** MediaPipe Hands (via `@mediapipe/tasks-vision`)
- **Styling:** Pure CSS (Custom properties, glassmorphism, keyframe animations)
- **State Management:** React Context API + `useReducer`

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- A modern web browser (Chrome, Edge, or Firefox)
- A webcam

### Installation

1. Clone the repository: