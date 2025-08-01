// CALENDAR DAILY GRID
import { useTheme, useMediaQuery, Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import { getPerfArrow, getPerfColor, getVolColor } from '../Utils/utils';
import { LIQ_PATTERNS } from '../constants/constants';

export function CalendarGrid({
  calData,
  palette,
  filtVol,
  filtLiquidity,
  month,
  year,
  today,
  onCellClick,
  onCellHover,
  onCellLeave,
  themeZoom,
  selRange,
  compareData,
  compareMode,
}) {
  // for mobile responsive
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  // Prepare cells for this month + starting weekday
  let firstDay = new Date(year, month, 1).getDay();
  let totalDays = new Date(year, month + 1, 0).getDate();
  let grid = Array.from({ length: firstDay + totalDays }, (_, idx) =>
    idx < firstDay ? null : calData[idx - firstDay]
  );
  function isInRange(day) {
    if (selRange.length < 2) return false;
    let a = selRange[0].date,
      b = selRange[1].date,
      d = day.date;
    return d >= (a < b ? a : b) && d <= (a > b ? a : b);
  }
  function isCompared(day) {
    return compareData.some((d) => d.date?.getTime() === day.date?.getTime());
  }

  console.log(palette, 'pal_');

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: isMobile
            ? 'repeat(2, 1fr)'
            : `repeat(7, ${92 * themeZoom}px)`,
          gap: isMobile ? 1 : 2,
          justifyContent: 'center',
          mb: 3,
        }}
      >
        {/* Day labels */}
        {[...Array(7)].map((_, i) => (
          <Box
            key={i}
            sx={{
              textAlign: 'center',
              fontWeight: 'bold',
              fontSize: isMobile ? 13 : 15,
              display: isMobile && i > 1 ? 'none' : undefined,
            }}
          >
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]}
          </Box>
        ))}
        {grid.map((cell, idx) =>
          cell ? (
            <Box
              key={cell.day}
              sx={{
                border:
                  today.getDate() === cell.day &&
                  today.getMonth() === month &&
                  today.getFullYear() === year
                    ? '2px solid #3f51b5'
                    : '1px solid #bdbdbd',
                borderRadius: 2,
                bgcolor: isInRange(cell)
                  ? '#b3e5fc'
                  : isCompared(cell)
                  ? '#ffecb3'
                  : getVolColor(
                      cell.volatility,
                      filtVol[0],
                      filtVol[1],
                      palette
                    ),
                minHeight: 65 * themeZoom,
                minWidth: 85 * themeZoom,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
              onClick={() => onCellClick(cell)}
              onMouseOver={(e) => onCellHover(e, cell)}
              onMouseLeave={onCellLeave}
            >
              <Typography variant="subtitle2" fontWeight="bold">
                {cell.day}
              </Typography>
              {/* Volatility Heatmap: background color */}
              {/* Liquidity: draw bar/circle/stripes patterns */}
              <Box
                sx={{
                  width: '70%',
                  m: '2px auto',
                  height: 11,
                  bgcolor: '#fafafa',
                  borderRadius: 1,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    width: `${Math.min((cell.liquidity / 10000) * 100, 100)}%`,
                    bgcolor:
                      cell.liquidity > 8000
                        ? '#0288d1'
                        : cell.liquidity > 4000
                        ? '#fff59d'
                        : '#e0e0e0',
                    height: '100%',
                    borderRadius: 1,
                  }}
                />
                {/* Simulate patterns for high liquidity */}
                {cell.liquidity > 8000 && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      bgcolor: 'rgba(0,0,0,0.02)',
                      background: `${LIQ_PATTERNS[2]}`,
                    }}
                  />
                )}
              </Box>
              {/* Performance arrow: up/down/neutral */}
              <Typography
                variant="h6"
                sx={{ color: getPerfColor(cell.perf), fontWeight: 'bold' }}
              >
                {getPerfArrow(cell.perf)}
              </Typography>
              {/* Tooltip help */}
              <Typography variant="caption">
                {cell.perf > 1 ? 'Gain' : cell.perf < -1 ? 'Loss' : 'Neutral'}
              </Typography>
            </Box>
          ) : (
            <Box key={idx} />
          )
        )}
      </Box>
    </motion.div>
  );
}
