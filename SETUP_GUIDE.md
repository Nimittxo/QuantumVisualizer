# QuantumViz — Setup & Usage Guide

## 📋 Quick Setup

### Step 1: Open the Application
Simply open `index.html` in your web browser.

**Recommended:** Use a modern browser (Chrome, Firefox, Safari, or Edge)

### Step 2: Login or Register
- **New User:** Click "Create Account" and fill in your details
- **Demo User:** Use these credentials:
  - Email: `demo@quantumviz.com`
  - Password: `demo123`

### Step 3: Start Building Quantum Circuits!

---

## 🎮 User Interface Guide

### Left Sidebar - Quantum Gates
Choose gates to build your circuit:
- **Single-Qubit:** H, X, Y, Z, S, T gates
- **Rotation Gates:** Rx, Ry, Rz with adjustable angle θ
- **Multi-Qubit:** CNOT, CZ, SWAP gates
- **Actions:** Run Circuit, Reset to |0⟩

### Main Area - Circuit Views
Switch between four views using tabs:

#### 1. Bloch Sphere (Default)
- 3D visualization of quantum state
- **Drag with mouse** to rotate view
- Shows real-time state coordinates
- Below: Animation playback controls

#### 2. Circuit Builder
- Visual circuit wire representation
- Click gate chips to remove
- Matrix preview for selected gates
- Preset circuits (Bell, GHZ, QFT, Superposition)

#### 3. Algorithm Runner
- Pre-built quantum algorithms
- Deutsch's Algorithm
- Grover's Search
- Quantum Fourier Transform
- Phase Estimation (QPE)
- Quantum Teleportation

#### 4. State Evolution
- Track how state changes with each gate
- Multiple graphs showing amplitude evolution
- Measurement probability distribution
- Gate log and fidelity trace

### Right Sidebar - Quantum State Info
Real-time information about your quantum system:
- **Quantum State** — Current state vector
- **Entanglement Status** — Detect correlated qubits
- **Measurement** — Collapse state and record outcomes
- **Probability Amplitudes** — Bar chart of probabilities
- **Custom Rotation** — Apply arbitrary U(θ,φ) rotation

### Header - User Menu
- **Logo** — Click for about information
- **User Profile** — Click to view account info and logout
- **Status Badges** — Shows available features

---

## 🧮 How to Build a Quantum Circuit

### Example: Create a Bell State

1. **Apply Hadamard (H) Gate**
   - Puts first qubit in superposition
   - State becomes: (|0⟩ + |1⟩)/√2 ⊗ |0⟩

2. **Apply CNOT Gate**
   - Entangles the two qubits
   - Final state: (|00⟩ + |11⟩)/√2
   - This is the Bell state |Φ+⟩

3. **View Bloch Sphere**
   - See the entangled state representation
   - Notice both qubits are correlated

4. **Measure State**
   - Click "⟨ψ|M|ψ⟩ Collapse" button
   - Randomly get |00⟩ or |11⟩
   - Notice the correlation!

5. **Reset**
   - Click "Reset to |0⟩" to start over

---

## 🔄 Understanding the Visualizations

### Bloch Sphere
- **Center point** — Reference origin
- **Arrow** — Current quantum state
- **Coordinates** — (θ, φ) angles
- **|0⟩** — Top (north pole)
- **|1⟩** — Bottom (south pole)
- **Superposition** — Anywhere on sphere

### Probability Chart
- **Height of bars** — Amplitude squared (probability)
- **Four bars** — One for each basis state (|00⟩, |01⟩, |10⟩, |11⟩)
- **Sum to 100%** — Total probability

### State Evolution
- **Horizontal axis** — Time (gate applications)
- **Vertical axis** — Probability amplitude
- **Lines** — Probability of each basis state over time
- **Vertical dashes** — Where gates were applied

---

## 💡 Tips & Tricks

### Gate Angles
- Slide the θ angle slider before applying rotation gates
- Default: π/2 (90 degrees)
- Change: 0 to 2π radians

### Measurement History
- Recent measurements shown as chips
- Hover over chips to see pattern
- Clear by resetting circuit

### Animation Playback
- Click "Play" to step through gates
- Slow-motion visualization of state changes
- Great for learning gate effects

### Custom Rotations
- Use φ and θ sliders in right sidebar
- Click "Apply" to create arbitrary U(θ,φ) rotation
- Useful for precise state manipulation

### Preset Circuits
- Quick-load famous quantum states
- Bell State: Two-qubit entanglement
- GHZ: Multi-qubit entanglement
- QFT: Fourier transform on 2 qubits
- Superposition: Equal combination of basis states

---

## 📊 Quantum Concepts Explained

### Superposition
- State is combination of multiple basis states
- Probabilities add to 1
- Hadamard gate creates superposition

### Entanglement
- Qubits become correlated
- Measuring one affects the other
- CNOT gate creates entanglement

### State Vector |ψ⟩
- Mathematical description: |ψ⟩ = α|00⟩ + β|01⟩ + γ|10⟩ + δ|11⟩
- Complex coefficients (α, β, γ, δ)
- |amplitude|² = probability of measuring that state

### Measurement Collapse
- Measuring a quantum state collapses it
- Result is probabilistic
- State becomes one of basis states with 100% probability

### Entanglement Detection
- Product state: qubits are independent
- Entangled state: qubits are correlated
- Shown as "Entangled state!" or "Product state"

---

## 🔐 User Accounts

### Creating a New Account
1. Click "Create Account" tab
2. Enter full name
3. Enter email address
4. Enter password (min 6 characters)
5. Confirm password
6. Agree to terms
7. Click "Create Account"

### Logging In
1. Enter email
2. Enter password
3. Optional: Check "Remember me"
4. Click "Sign In"

### Viewing Profile
1. Click your name in top-right corner
2. View account information
3. See member since date
4. Click "Sign Out" to logout

---

## ⚙️ Browser Tips

### For Best Performance
- Use latest browser version
- Close other tabs
- Disable browser extensions if problems occur
- Clear cache if issues persist

### Supported Browsers
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers

---

## 🆘 Common Issues & Solutions

### "Can't login"
- Check email spelling
- Verify password is correct
- Try demo credentials: demo@quantumviz.com / demo123
- Clear browser cookies

### "Bloch sphere not rendering"
- Update browser
- Check JavaScript is enabled
- Try a different browser
- Clear cache

### "Slow performance"
- Close other applications
- Reduce number of gates
- Clear browser cache
- Restart browser

### "Data not saving"
- Check localStorage is enabled
- Try private/incognito mode
- Check browser storage quota

---

## 📚 Learning Path

### Beginner
1. Start with Hadamard gate
2. Try single-qubit rotations
3. Observe Bloch sphere changes
4. Load preset circuits

### Intermediate
1. Apply multi-qubit gates
2. Create Bell states
3. Study entanglement
4. Run measurements

### Advanced
1. Design custom circuits
2. Combine multiple gates
3. Study state evolution
4. Analyze quantum algorithms

---

## 🎯 Project Features Checklist

- ✅ User authentication system
- ✅ Quantum gate library (15+ gates)
- ✅ Interactive Bloch sphere
- ✅ Circuit builder
- ✅ Measurement simulation
- ✅ State evolution tracking
- ✅ Algorithm demonstrations
- ✅ Real-time visualizations
- ✅ User profile management
- ✅ Dark-themed UI

---

## 📞 Getting Help

1. **Read comments** in the code files
2. **Check quantum computing basics** online
3. **Try preset circuits** for examples
4. **Experiment** with different gates
5. **Refer to README.md** for technical details

---

**Happy Quantum Computing! 🚀**
