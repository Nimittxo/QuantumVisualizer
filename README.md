# QuantumViz — Quantum Visual Simulator

A professional web-based quantum computing simulator with user authentication, advanced state visualization, and comprehensive quantum gate operations.

## 🎯 Project Features

- **User Authentication System** — Sign up, login, and user profile management
- **Interactive Quantum Simulator** — Build and run quantum circuits
- **Bloch Sphere Visualization** — 3D interactive visualization of quantum states
- **Quantum Gate Library** — Single-qubit, multi-qubit, and rotation gates
- **Circuit Builder** — Drag-and-drop circuit design interface
- **Algorithm Runner** — Pre-built quantum algorithm demonstrations
- **State Evolution Tracking** — Monitor quantum state changes over time
- **Measurement & Collapse** — Quantum state measurement simulation
- **Advanced Analytics** — Probability distributions, state vectors, fidelity traces

## 📁 Project Structure

```
project/
├── index.html                  # Login page
├── dashboard.html              # Main application (quantum simulator)
├── css/
│   ├── login.css              # Login page styles
│   └── dashboard.css          # Main application styles
├── js/
│   ├── auth.js                # Authentication system
│   └── dashboard-app.js       # Quantum simulator engine
└── README.md                  # This file
```

## 🚀 Getting Started

### Quick Start

1. Open `index.html` in a modern web browser
2. Use the demo credentials:
   - **Email:** `demo@quantumviz.com`
   - **Password:** `demo123`
3. Or create a new account

### Features Overview

#### Authentication System
- **Sign In** — Login with existing credentials
- **Create Account** — Register new user accounts
- **User Profile** — View account information
- **Session Management** — Secure login/logout

#### Quantum Simulator

##### Single-Qubit Gates
- **H (Hadamard)** — Creates superposition
- **X, Y, Z** — Pauli gates
- **S, T** — Phase gates

##### Rotation Gates
- **Rx, Ry, Rz** — Rotation around X, Y, Z axes
- **Adjustable angle θ** — Interactive angle slider

##### Multi-Qubit Gates
- **CNOT** — Controlled NOT gate
- **CZ** — Controlled Phase gate
- **SWAP** — Swap operation

##### Interactive Features
- **Bloch Sphere** — 3D quantum state visualization (drag to rotate)
- **Circuit Builder** — Visual circuit construction
- **State Evolution** — Track state changes through circuit
- **Measurement** — Collapse quantum states and record outcomes
- **Preset Circuits** — Load Bell states, GHZ, QFT, superposition

## 🔐 Authentication

### User Management
Users are stored locally using browser's `localStorage`. This is ideal for:
- Demo applications
- Learning environments
- Local testing

### For Production
Replace localStorage with:
- Backend database (Firebase, PostgreSQL, etc.)
- Secure token-based authentication (JWT)
- Password hashing and encryption

### Demo Account
```
Email: demo@quantumviz.com
Password: demo123
```

## 🧮 Quantum Engine

### State Representation
- 2-qubit system with 4-dimensional Hilbert space
- Complex number state vector: |ψ⟩ = α|00⟩ + β|01⟩ + γ|10⟩ + δ|11⟩

### Gate Operations
- Single-qubit gates applied to specific qubits
- Multi-qubit controlled operations
- Full unitary matrix multiplication

### Measurements
- Probabilistic collapse to basis states
- Shot histogram tracking
- Statistical analysis

## 📊 Visualizations

### Bloch Sphere
- Interactive 3D representation
- Real-time state updates
- Lattitude/longitude gridlines
- Drag to rotate view

### Probability Charts
- Bar charts of basis probabilities
- Animated transitions
- Color-coded basis states

### State Evolution
- Line graphs of state probabilities over time
- Gate application markers
- Multi-basis tracking

### Circuit Diagram
- Visual wire representation
- Gate chips with remove functionality
- Matrix preview for selected gates

## 🎨 User Interface

### Color Scheme
- **Cyan** (#00e5ff) — Primary color, single-qubit gates
- **Violet** (#b06eff) — Rotation gates
- **Teal** (#00ffc8) — Multi-qubit gates
- **Dark Blue** (#050810) — Background

### Layout
- **Three-column layout** — Sidebar, main content, sidebar
- **Tab-based navigation** — Switch between simulator views
- **Responsive design** — Works on different screen sizes
- **Dark theme** — Easy on the eyes for long sessions

## 🔧 Technical Stack

### Frontend
- **HTML5** — Semantic structure
- **CSS3** — Advanced styling, animations, gradients
- **Vanilla JavaScript** — No frameworks required
- **Canvas API** — Bloch sphere and chart rendering

### Browser APIs
- **localStorage** — User data and authentication
- **Canvas 2D Context** — Graphics rendering
- **Event Listeners** — Interactive controls

## 📱 Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🎓 Learning Resources

### Quantum Computing Concepts
- **Bloch Sphere** — Geometric representation of single-qubit states
- **Superposition** — Quantum states as linear combinations
- **Entanglement** — Correlated multi-qubit states
- **Measurement** — Wave function collapse

### Gate Operations
- **Hadamard Gate** — Creates equal superposition
- **Pauli Gates** — Bit/phase flip operations
- **Rotation Gates** — Arbitrary rotations on Bloch sphere
- **Controlled Gates** — Multi-qubit interactions

## 🚀 Future Enhancements

- [ ] Multi-qubit circuit builder (>2 qubits)
- [ ] More quantum algorithms (Shor's, Simon's)
- [ ] Noise simulation
- [ ] Circuit optimization
- [ ] Export/import circuits
- [ ] Real backend integration
- [ ] Advanced state tomography
- [ ] Performance metrics

## ⚙️ Configuration

### Modifying System
Edit `js/dashboard-app.js`:
```javascript
const NUM_QUBITS = 2;  // Number of qubits
const DIM = 4;         // Hilbert space dimension (2^NUM_QUBITS)
```

### Theme Colors
Edit `:root` in `css/dashboard.css`:
```css
--cyan: #00e5ff;
--violet: #b06eff;
--teal: #00ffc8;
```

## 📝 API Reference

### Authentication Functions
```javascript
handleLogin(event)      // Process login form
handleRegister(event)   // Process registration
handleLogout()          // Sign out current user
checkAuth()            // Verify user authentication
```

### Quantum Operations
```javascript
applyGate(gateName)     // Apply quantum gate to state
measureState()          // Measure and collapse state
resetState()            // Return to |00⟩
```

### Visualization
```javascript
drawBloch()             // Render Bloch sphere
updateProbCanvas()      // Update probability chart
updateEvolutionCanvas() // Update state evolution
```

## 🐛 Troubleshooting

### Login Issues
- Clear browser cache/cookies
- Check demo credentials
- Verify JavaScript is enabled

### Visualization Problems
- Update browser to latest version
- Check canvas support
- Disable browser extensions

### Performance
- Large circuits may slow rendering
- Clear gate log if too large
- Close unused tabs

## 📄 License

This project is open-source and available for educational purposes.

## 👨‍💻 Development

### Local Testing
1. Open `index.html` directly in browser (file:// protocol)
2. Or use a local web server:
   ```bash
   python -m http.server 8000
   # Open http://localhost:8000
   ```

### Code Structure
- **Modular organization** — Separate auth, styling, and logic
- **Event-driven** — Interactive UI with immediate feedback
- **Well-commented** — Clear quantum physics explanations
- **Extensible** — Easy to add gates and algorithms

## 🤝 Contributing

To extend this project:
1. Add new quantum gates in `GATES` object
2. Implement new algorithms in circuit presets
3. Enhance visualizations using Canvas API
4. Improve authentication with backend integration

## 📞 Support

For issues, questions, or suggestions, refer to the code comments and quantum computing resources online.

---

**QuantumViz** — Making Quantum Computing Visible and Interactive
