import { useTheme, useMediaQuery, Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import { getPerfArrow, getPerfColor, getVolColor } from '../Utils/utils';

export function MonthlyGrid({
  monthAgg,
  palette,
  today,
  onCellClick,
  onCellHover,
  onCellLeave,
  themeZoom,
  selRange,
  compareData,
  compareMode,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Box
        sx={{
          display: 'flex',
          gap: isMobile ? 1 : 2,
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            minWidth: (isMobile ? 90 : 380) * themeZoom,
            minHeight: (isMobile ? 55 : 115) * themeZoom,
            bgcolor: getVolColor(monthAgg?.volatility, 0.5, 4, palette),
            borderRadius: 2,
            border: '2px solid #3f51b5',
            p: isMobile ? 1 : 2,
            cursor: 'pointer',
            position: 'relative',
            fontSize: isMobile ? 13 : 15,
          }}
          onClick={() => onCellClick(monthAgg)}
          onMouseOver={(e) => onCellHover(e, monthAgg)}
          onMouseLeave={onCellLeave}
        >
          <Typography fontWeight="bold">Monthly Overview</Typography>
          <Typography fontSize={17}>
            Volatility: <b>{monthAgg.volatility}</b>
          </Typography>
          <Typography fontSize={17}>
            Liquidity: <b>{monthAgg?.liquidity}</b>
          </Typography>
          <Box
            sx={{
              width: '92%',
              m: '0.9em auto',
              height: 18,
              bgcolor: '#fafafa',
              borderRadius: 2,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                width: `${Math.min(
                  (monthAgg.liquidity / (10000 * monthAgg.days.length)) * 100,
                  100
                )}%`,
                bgcolor:
                  monthAgg.liquidity > 250000
                    ? '#0288d1'
                    : monthAgg.liquidity > 120000
                    ? '#fff59d'
                    : '#e0e0e0',
                height: '100%',
                borderRadius: 1,
              }}
            />
          </Box>
          <Typography fontSize={16} color={getPerfColor(monthAgg?.perf)}>
            Performance: {monthAgg?.perf}% {getPerfArrow(monthAgg?.perf)}
          </Typography>
          <Typography variant="caption">
            RSI: {monthAgg?.rsi} | VIX: {monthAgg?.vix} | MA7: {monthAgg?.ma7}
          </Typography>
        </Box>
      </Box>
    </motion.div>
  );
}
