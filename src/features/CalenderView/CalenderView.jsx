import React, { useState, useRef } from 'react';
import { useTheme, useMediaQuery } from '@mui/material';
import { motion } from 'framer-motion';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Grid,
  IconButton,
  Select,
  MenuItem,
  Box,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  Today as TodayIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  FileDownload as FileDownloadIcon,
  Info as InfoIcon,
  FilterAlt as FilterAltIcon,
  Close as CloseIcon,
  OpenInFull as OpenInFullIcon,
  Brightness4 as Brightness4Icon,
  Brightness7 as Brightness7Icon,
  Done as DoneIcon,
  CompareArrows,
  PictureAsPdf,
} from '@mui/icons-material';
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip as ChartTooltip,
} from 'chart.js';
import {
  aggregateMonthly,
  aggregateWeekly,
  exportCalendarToPDF,
  exportCSV,
  generateCalendarData,
  getPerfArrow,
  getPerfColor,
  getRandomFloat,
  startEndString,
} from '../../Utils/utils';
import { WeeklyGrid } from '../../components/WeeklyGrid';
import { CalendarGrid } from '../../components/CalendarGrid';
import { MonthlyGrid } from '../../components/MonthlyGrid';
import { ASSETS, PERF_COLORS, THEME_COLORS } from '../../constants/constants';

// Register Chart.js components
Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  ChartTooltip
);

// Simulated orderbook data
function useMockOrderbook(asset) {
  // This simulates a rapidly updating orderbook
  const [data, setData] = React.useState({
    bids: [
      { price: 100.1, size: 0.3 },
      { price: 100, size: 2.1 },
      { price: 99.9, size: 5.4 },
    ],
    asks: [
      { price: 100.2, size: 0.2 },
      { price: 100.3, size: 1.6 },
      { price: 100.5, size: 8.2 },
    ],
  });
  React.useEffect(() => {
    let interval = setInterval(() => {
      setData({
        bids: Array.from({ length: 5 }, (_, i) => ({
          price: getRandomFloat(98, 100),
          size: getRandomFloat(0.1, 8),
        })),
        asks: Array.from({ length: 5 }, (_, i) => ({
          price: getRandomFloat(100, 102),
          size: getRandomFloat(0.1, 8),
        })),
      });
    }, 1500);
    return () => clearInterval(interval);
  }, [asset]);
  return data;
}

function CalendarView() {
  // Calendar state
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());
  const [view, setView] = useState('daily');
  const [asset, setAsset] = useState(ASSETS[0].id);
  const [filtVol, setFiltVol] = useState([0.5, 4]);
  const [filtLiquidity, setFiltLiquidity] = useState([100, 10000]);
  const [themeIdx, setThemeIdx] = useState(0);
  const [showTooltip, setShowTooltip] = useState(null); // {anchor:{x,y}, data:{}}
  const [zoom, setZoom] = useState(1);
  const [selRange, setSelRange] = useState([]); // start, end (date obj)
  const [showDashboard, setShowDashboard] = useState(false);
  const [dashData, setDashData] = useState(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareData, setCompareData] = useState([]);
  const chartRef = useRef(null);
  const [dark, setDark] = useState(false);
  // Generate demo data
  const calData = React.useMemo(
    () => generateCalendarData({ month, year, asset }),
    [month, year, asset]
  );
  const weeks = aggregateWeekly(calData);
  const monthAgg = aggregateMonthly(calData);
  const palette = THEME_COLORS?.[themeIdx]?.palette;

  // Keyboard navigation
  React.useEffect(() => {
    function onKeyDown(e) {
      if (showDashboard || showTooltip) return;
      if (e.key === 'ArrowLeft') setMonth((m) => (m === 0 ? 11 : m - 1));
      if (e.key === 'ArrowRight') setMonth((m) => (m === 11 ? 0 : m + 1));
      if (e.key === 'ArrowUp') setYear((y) => y + 1);
      if (e.key === 'ArrowDown') setYear((y) => y - 1);
      if (e.key === 'Escape') setSelRange([]);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showDashboard, showTooltip]);

  // Chart rendering for dashboard
  React.useEffect(() => {
    if (!dashData || !chartRef.current) return;
    // Simple volume bar chart for selected day/week/month
    const ctx = chartRef.current.getContext('2d');
    if (chartRef.current._chartInstance)
      chartRef.current._chartInstance.destroy();
    chartRef.current._chartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Open', 'High', 'Low', 'Close'],
        datasets: [
          {
            label: 'Price',
            data: [
              dashData.ohlc.open,
              dashData.ohlc.high,
              dashData.ohlc.low,
              dashData.ohlc.close,
            ],
            backgroundColor: [
              PERF_COLORS?.pos,
              PERF_COLORS?.pos,
              PERF_COLORS?.neg,
              PERF_COLORS?.neu,
            ],
          },
        ],
      },
      options: { responsive: false, plugins: { legend: { display: false } } },
    });
    // Add cleanup
    return () => {
      if (chartRef.current._chartInstance)
        chartRef.current._chartInstance.destroy();
    };
  }, [dashData]);

  const orderbook = useMockOrderbook(asset);

  // Range selection logic
  function handleDateClick(d) {
    if (compareMode) {
      if (compareData.length < 2) setCompareData([...compareData, d]);
      else setCompareData([d]);
      setSelRange([]);
      setShowDashboard(false);
      return;
    }
    if (selRange.length === 0) setSelRange([d]);
    else if (selRange.length === 1) setSelRange([selRange[0], d]);
    else setSelRange([]);
    setShowDashboard(true);
    setDashData(d);
  }

  function handleCellMouseOver(e, d) {
    setShowTooltip({
      anchor: { x: e?.clientX, y: e?.clientY },
      data: d,
    });
  }
  function handleCellMouseLeave() {
    setShowTooltip(null);
  }
  function handleExport(type) {
    if (view === 'daily') exportCSV(calData, 'daily');
    else if (view === 'weekly') exportCSV(weeks, 'weekly');
    else if (view === 'monthly') exportCSV([monthAgg], 'monthly');
  }
  // Layout
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div id="calendar-pdf-target">
        <Box
          sx={{
            bgcolor: dark ? '#181818' : '#fafafa',
          }}
        >
          {/* <CssBaseline /> */}
          <AppBar position="sticky" color={dark ? 'default' : 'primary'}>
            <Toolbar>
              <Typography textAlign="center" variant="h6" sx={{ flexGrow: 1 }}>
                Market Seasonality Explorer
              </Typography>
              {/* <Box sx={{ display: { xs: 'none', md: 'flex' }, mr: 2 }}>
            <Tooltip title="Switch Theme">
              <IconButton color="inherit" onClick={() => setDark((d) => !d)}>
                {dark ? <Brightness7Icon /> : <Brightness4Icon />}
              </IconButton>
            </Tooltip>
          </Box> */}
            </Toolbar>
          </AppBar>
          {/* Controls */}
          <Container
            sx={{
              mt: 3,
              px: isMobile ? 2 : 3,
              width: '100vw !important',
            }}
          >
            <Grid
              container
              spacing={isMobile ? 1 : 2}
              alignItems="center"
              justifyContent="space-between"
            >
              <Grid item xs={12} md={8}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    flexWrap: 'wrap',
                  }}
                >
                  <IconButton onClick={() => setYear((y) => y - 1)}>
                    <ArrowBackIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => setMonth((m) => (m === 0 ? 11 : m - 1))}
                  >
                    <ArrowBackIcon />
                  </IconButton>
                  <Typography variant="subtitle1">{year}</Typography>
                  <Typography variant="subtitle1">
                    {new Date(year, month).toLocaleString('default', {
                      month: 'long',
                    })}
                  </Typography>
                  <Tooltip title="Go to Today">
                    <IconButton
                      onClick={() => {
                        setMonth(today.getMonth());
                        setYear(today.getFullYear());
                      }}
                    >
                      <TodayIcon
                        color={
                          month === today.getMonth() &&
                          year === today.getFullYear()
                            ? 'primary'
                            : 'inherit'
                        }
                      />
                    </IconButton>
                  </Tooltip>
                  <IconButton
                    onClick={() => setMonth((m) => (m === 11 ? 0 : m + 1))}
                  >
                    <ArrowForwardIcon />
                  </IconButton>
                  <IconButton onClick={() => setYear((y) => y + 1)}>
                    <ArrowForwardIcon />
                  </IconButton>
                  <Select
                    size="small"
                    sx={{ minWidth: 110 }}
                    value={view}
                    onChange={(e) => setView(e.target.value)}
                  >
                    <MenuItem value="daily">Daily</MenuItem>
                    <MenuItem value="weekly">Weekly</MenuItem>
                    <MenuItem value="monthly">Monthly</MenuItem>
                  </Select>
                  <Select
                    size="small"
                    sx={{ minWidth: 110 }}
                    value={asset}
                    onChange={(e) => setAsset(e.target.value)}
                  >
                    {ASSETS.map((a) => (
                      <MenuItem value={a.id} key={a.id}>
                        {a.name}
                      </MenuItem>
                    ))}
                  </Select>
                  <Tooltip title="Zoom In">
                    <IconButton
                      onClick={() => setZoom((z) => Math.min(2, z + 0.25))}
                    >
                      <ZoomInIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Zoom Out">
                    <IconButton
                      onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
                    >
                      <ZoomOutIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Export as CSV">
                    <IconButton onClick={() => handleExport('csv')}>
                      <FileDownloadIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Download PDF">
                    <IconButton onClick={exportCalendarToPDF}>
                      <PictureAsPdf />
                    </IconButton>
                  </Tooltip>
                  {/* <Tooltip title="Compare Mode">
                <IconButton
                  onClick={() => setCompareMode((mode) => !mode)}
                  color={compareMode ? 'primary' : 'default'}
                >
                  <CompareArrows />
                </IconButton>
              </Tooltip> */}
                  {/* <Tooltip title="Select Theme"> */}
                  <Select
                    size="small"
                    sx={{ ml: 2, minWidth: 110 }}
                    value={themeIdx}
                    onChange={(e) => setThemeIdx(e.target.value)}
                  >
                    {THEME_COLORS?.map((t, idx) => (
                      <MenuItem value={idx} key={t.name}>
                        {t.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {/* </Tooltip> */}
                </Box>
              </Grid>
              {/* <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              <Tooltip title="Volatility Filter">
                <Box>
                  <Typography variant="caption">Volatility</Typography>
                  <Slider
                    value={filtVol}
                    onChange={(e, v) => setFiltVol(v)}
                    min={0.5}
                    max={4}
                    step={0.1}
                    sx={{ width: 100 }}
                    valueLabelDisplay="auto"
                  />
                </Box>
              </Tooltip>
              <Tooltip title="Liquidity Filter">
                <Box>
                  <Typography variant="caption">Liquidity</Typography>
                  <Slider
                    value={filtLiquidity}
                    onChange={(e, v) => setFiltLiquidity(v)}
                    min={100}
                    max={10000}
                    step={100}
                    sx={{ width: 100 }}
                    valueLabelDisplay="auto"
                  />
                </Box>
              </Tooltip>
            </Box>
          </Grid> */}
            </Grid>
          </Container>
          {/* Calendar main */}
          <Container sx={{ mt: 2, mb: 4 }}>
            {/* Render calendar for different views */}
            {view === 'daily' && (
              <CalendarGrid
                calData={calData}
                palette={palette}
                filtVol={filtVol}
                filtLiquidity={filtLiquidity}
                month={month}
                year={year}
                today={today}
                onCellClick={handleDateClick}
                onCellHover={handleCellMouseOver}
                onCellLeave={handleCellMouseLeave}
                themeZoom={zoom}
                selRange={selRange}
                compareData={compareData}
                compareMode={compareMode}
              />
            )}
            {view === 'weekly' && (
              <WeeklyGrid
                weeks={weeks}
                palette={palette}
                filtVol={filtVol}
                filtLiquidity={filtLiquidity}
                today={today}
                onCellClick={handleDateClick}
                onCellHover={handleCellMouseOver}
                onCellLeave={handleCellMouseLeave}
                themeZoom={zoom}
                selRange={selRange}
                compareData={compareData}
                compareMode={compareMode}
              />
            )}
            {view === 'monthly' && (
              <MonthlyGrid
                monthAgg={monthAgg}
                palette={palette}
                today={today}
                onCellClick={handleDateClick}
                onCellHover={handleCellMouseOver}
                onCellLeave={handleCellMouseOver}
                themeZoom={zoom}
                selRange={selRange}
                compareData={compareData}
                compareMode={compareMode}
              />
            )}
          </Container>
          {/* Tooltip overlay */}
          {!isMobile && showTooltip && (
            <Box
              sx={{
                pointerEvents: 'none',
                position: 'fixed',
                left: showTooltip?.anchor.x + 20,
                top: showTooltip?.anchor.y,
                zIndex: 1500,
                p: 2,
                bgcolor: '#fff',
                color: '#222',
                boxShadow: 2,
                borderRadius: 2,
                fontSize: 14,
              }}
            >
              <Typography variant="subtitle2">
                {showTooltip?.data?.date?.toLocaleDateString() ||
                  startEndString(
                    showTooltip?.data?.start,
                    showTooltip?.data?.end
                  )}
              </Typography>
              <Typography>
                Volatility: <b>{showTooltip?.data?.volatility}</b>
              </Typography>
              <Typography>
                Liquidity: <b>{showTooltip?.data?.liquidity}</b>
              </Typography>
              <Typography>
                Perf:{' '}
                <b style={{ color: getPerfColor(showTooltip?.data?.perf) }}>
                  {showTooltip?.data?.perf}%{' '}
                  {getPerfArrow(showTooltip?.data?.perf)}
                </b>
              </Typography>
              <Typography fontSize={12}>
                RSI: {showTooltip?.data?.rsi} | MA7: {showTooltip?.data?.ma7}
              </Typography>
              <Typography fontSize={12}>
                VIX: {showTooltip?.data?.vix}
              </Typography>
            </Box>
          )}
          {/* Info Dashboard Drawer or Dialog */}
          <Dialog
            open={showDashboard}
            onClose={() => setShowDashboard(false)}
            maxWidth="md"
            fullWidth
          >
            <DialogTitle>
              Dashboard for{' '}
              {dashData?.date?.toLocaleDateString() ||
                (dashData?.start &&
                  dashData?.end &&
                  startEndString(dashData.start, dashData.end))}
              <IconButton
                onClick={() => setShowDashboard(false)}
                sx={{ position: 'absolute', right: 12, top: 12 }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent
              sx={{
                px: isMobile ? 0.5 : 3,
                py: isMobile ? 1 : 3,
              }}
            >
              {dashData && (
                <Grid container spacing={3} p={2}>
                  <Grid item xs={12} md={4}>
                    <Typography>
                      Open: <b>{dashData.ohlc.open}</b>
                    </Typography>
                    <Typography>
                      High: <b>{dashData.ohlc.high}</b>
                    </Typography>
                    <Typography>
                      Low: <b>{dashData.ohlc.low}</b>
                    </Typography>
                    <Typography>
                      Close: <b>{dashData.ohlc.close}</b>
                    </Typography>
                    <Typography>
                      Volume: <b>{dashData.liquidity}</b>
                    </Typography>
                    <Typography>
                      Volatility (stdev): <b>{dashData.volatility}</b>
                    </Typography>
                    <Typography>
                      Performance:{' '}
                      <b style={{ color: getPerfColor(dashData.perf) }}>
                        {dashData.perf}% {getPerfArrow(dashData.perf)}
                      </b>
                    </Typography>
                    <Typography>
                      RSI: <b>{dashData.rsi}</b>
                    </Typography>
                    <Typography>
                      VIX: <b>{dashData.vix}</b>
                    </Typography>
                    <Typography>
                      MA7: <b>{dashData.ma7}</b>
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle2">
                      Orderbook (Mock | {asset})
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Box>
                        <Typography fontSize={13}>Bids</Typography>
                        {orderbook.bids.map((b, i) => (
                          <Typography key={i} color="green">
                            {b.price}: {b.size}{' '}
                          </Typography>
                        ))}
                      </Box>
                      <Box>
                        <Typography fontSize={13}>Asks</Typography>
                        {orderbook.asks.map((a, i) => (
                          <Typography key={i} color="red">
                            {a.price}: {a.size}
                          </Typography>
                        ))}
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Typography variant="subtitle2">OHLC Chart</Typography>
                    <canvas
                      width={220}
                      height={140}
                      ref={chartRef}
                      style={{ background: '#fff', padding: 4 }}
                    ></canvas>
                  </Grid>
                  <Grid item xs={12}>
                    <Button onClick={() => handleExport('csv')}>
                      Export Data (CSV)
                    </Button>
                  </Grid>
                </Grid>
              )}
            </DialogContent>
          </Dialog>
          {/* Compare Results Dialog */}
          <Dialog
            open={compareData.length === 2}
            onClose={() => setCompareData([])}
            maxWidth="sm"
            fullWidth
          >
            <DialogTitle>
              Compare Mode
              <IconButton
                onClick={() => setCompareData([])}
                sx={{ position: 'absolute', right: 12, top: 12 }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent
              sx={{
                px: isMobile ? 0.5 : 3,
                py: isMobile ? 1 : 3,
              }}
            >
              <Typography>
                {compareData
                  .map(
                    (d) =>
                      d.date?.toLocaleDateString() ||
                      startEndString(d.start, d.end)
                  )
                  .join(' vs ')}
              </Typography>
              <Box sx={{ display: 'flex', gap: 3 }}>
                {compareData.map((d, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      border: '1px solid #ddd',
                      p: 2,
                      flex: 1,
                      borderRadius: 2,
                    }}
                  >
                    <Typography>
                      Volatility: <b>{d.volatility}</b>
                    </Typography>
                    <Typography>
                      Liquidity: <b>{d.liquidity}</b>
                    </Typography>
                    <Typography>
                      Performance:{' '}
                      <b style={{ color: getPerfColor(d.perf) }}>
                        {d.perf}% {getPerfArrow(d.perf)}
                      </b>
                    </Typography>
                    <Typography>
                      RSI: <b>{d.rsi}</b>
                    </Typography>
                    <Typography>
                      VIX: <b>{d.vix}</b>
                    </Typography>
                  </Box>
                ))}
              </Box>
            </DialogContent>
          </Dialog>
        </Box>
      </div>
    </motion.div>
  );
}
export default CalendarView;
