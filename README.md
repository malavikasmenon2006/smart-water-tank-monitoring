# 🌊 AquaControl

### Hardware-Independent IoT Water Tank Monitoring & Automation System

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge\&logo=node.js\&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge\&logo=express)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge\&logo=javascript\&logoColor=black)
![ESP32](https://img.shields.io/badge/ESP32-IoT-blue?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

---

## 📖 Overview

**AquaControl** is a full-stack IoT application that simulates a smart water tank monitoring and automation system.

The project is designed using a **hardware-independent architecture**, allowing the complete frontend and backend to be developed and tested without requiring an ESP32 or physical sensors. A built-in simulator continuously generates realistic sensor data, making the application immediately runnable while remaining fully compatible with real IoT hardware.

This project demonstrates concepts commonly used in industrial IoT systems, including REST APIs, automation logic, real-time dashboards, modular backend architecture, and embedded system integration.

---

## ✨ Features

* 🌊 Real-time water level monitoring
* ⚙️ Automatic and Manual pump control
* 📈 Live dashboard with historical data visualization
* 🔄 Built-in sensor simulator for hardware-independent testing
* 🌐 RESTful API built with Express.js
* 🧩 Modular MVC backend architecture
* 📊 Configurable water level thresholds
* 📡 Ready for ESP32 integration
* 🎯 Easy to extend for real-world deployments

---

## 🏗️ System Architecture

```
                +----------------------+
                |      ESP32           |
                | Ultrasonic Sensor    |
                | Pump Relay           |
                +----------+-----------+
                           |
                    HTTP POST Requests
                           |
                           ▼
               +-----------------------+
               |    Express Backend    |
               |-----------------------|
               | REST API              |
               | Automation Logic      |
               | System State          |
               | Data Simulator        |
               +----------+------------+
                          |
                  HTTP GET / JSON
                          |
                          ▼
                +----------------------+
                |   Web Dashboard      |
                | HTML • CSS • JS      |
                | Charts • Controls    |
                +----------------------+
```

---

## 📂 Project Structure

```
AquaControl/
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Clone the repository

```bash
git clone https://github.com/<your-username>/iot-water-tank-monitoring-system.git
```

### Install dependencies

```bash
cd Backend
npm install
```

### Start the backend

```bash
node server.js
```

### Open the dashboard

```
http://localhost:3000/index.html
```

The application immediately starts generating simulated sensor data.

---

## 📡 REST API

| Method | Endpoint          | Description                         |
| ------ | ----------------- | ----------------------------------- |
| GET    | `/api/status`     | Get complete system status          |
| GET    | `/api/history`    | Retrieve historical sensor data     |
| GET    | `/api/data`       | Current water level                 |
| POST   | `/api/data`       | Receive ESP32 sensor readings       |
| POST   | `/api/motor/on`   | Turn pump ON                        |
| POST   | `/api/motor/off`  | Turn pump OFF                       |
| POST   | `/api/mode`       | Switch between AUTO and MANUAL mode |
| POST   | `/api/thresholds` | Update water level thresholds       |

---

## ⚙️ Automation Logic

The backend continuously evaluates incoming water level readings.

```
Water Level < Low Threshold
            │
            ▼
     Pump turns ON

Water Level > High Threshold
            │
            ▼
     Pump turns OFF
```

This hysteresis-based control prevents rapid switching of the pump near threshold values.

---

## 🔌 ESP32 Integration

The backend is fully compatible with an ESP32 using HTTP requests.

Typical workflow:

1. ESP32 measures water level using an ultrasonic sensor.
2. Sensor readings are sent to the backend every two seconds.
3. Backend updates the system state.
4. Automation logic decides whether the motor should run.
5. Dashboard displays the updated information in real time.

To switch from simulation to real hardware:

* Disable the simulator inside `server.js`
* Upload the ESP32 firmware
* Update the server IP address
* Start monitoring live sensor data

---

## 🛠️ Technology Stack

| Component     | Technology                   |
| ------------- | ---------------------------- |
| Frontend      | HTML5, CSS3, JavaScript      |
| Charts        | Chart.js                     |
| Backend       | Node.js, Express.js          |
| Communication | REST API (JSON)              |
| Hardware      | ESP32, HC-SR04, Relay Module |
| Database      | In-memory JavaScript Objects |

---

## 🎯 Learning Outcomes

This project helped reinforce concepts such as:

* REST API development
* Backend architecture using Express.js
* Frontend-backend communication
* Industrial IoT workflows
* Hardware abstraction
* Automation algorithms
* Real-time dashboard development
* Modular software design

---

## 🚀 Future Improvements

* MQTT communication
* WebSocket-based live updates
* MongoDB integration
* User authentication
* Docker deployment
* Multi-tank monitoring
* Alert notifications (SMS/Email)
* Mobile application

---

## 📄 License

This project is released under the MIT License.

---

## 👩‍💻 Author

**Malavika S Menon**

B.Tech Computer Science Engineering
IIIT Kottayam

Interested in Embedded Systems, IoT, Backend Development, and Full-Stack Engineering.
