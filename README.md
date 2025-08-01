#  Market Seasonality Explorer

A fully interactive calendar-based data visualization tool built with React and Material UI for GoQuant's frontend assignment.

---

##  Features

-  **Multi-View Calendar**: Switch between Daily, Weekly, and Monthly views
-  **Volatility Heatmap**: Color-coded cells based on volatility levels
-  **Performance Indicators**:
  - Green ↑ for positive performance
  - Red ↓ for negative performance
  - Gray • for neutral days
-  **Dialog with Metrics**:
  - Open, High, Low, Close
  - Volume, Performance, Volatility
-  **Today Highlight**: Clearly marked current date
-  **Export as Image**: Export calendar as a PNG using `html2canvas`
- ⚙️ **Responsive & Accessible**: Works on all screen sizes with keyboard navigation support
-  **Real-time Data Ready**: Easily extendable for live APIs and order book integrations

---

##  Tech Stack

- **React** (Vite)
- **Material UI** for components and responsiveness
- **Day.js** for date manipulation
- **Framer Motion** for smooth transitions
- **html2canvas** for PNG export

---

##  Assumptions

- Static mock data used for demonstration
- No live API or backend integration
- Volatility and performance are randomly generated
- Designed based on provided UI reference image

---

##  Edge Cases Covered

- Empty data fallback
- Leap years and month-end transitions
- Today’s date visual highlight
- Performance extremes

---

##  Notes

- Unit tests not included due to time constraints
- All features tested manually

---

## 🛠️ How to Run Locally

1. **Clone the repo**
   ```bash
   git clone https://github.com/your-username/market-seasonality-explorer.git
   cd market-seasonality-explorer
   npm install
   npm run dev
