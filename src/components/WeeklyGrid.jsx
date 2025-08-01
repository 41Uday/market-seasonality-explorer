import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import {
  getPerfArrow,
  getPerfColor,
  getVolColor,
  startEndString,
} from '../Utils/utils';
import { LIQ_PATTERNS } from '../constants/constants';

export function WeeklyGrid({
  weeks,
  palette,
  filtVol,
  filtLiquidity,
  today,
  onCellClick,
  onCellHover,
  onCellLeave,
  themeZoom,
  selRange,
  compareData,
  compareMode,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          justifyContent: 'center',
        }}
      >
        {weeks.map((week, i) => (
          <Box
            key={i}
            sx={{
              minWidth: 230 * themeZoom,
              minHeight: 90 * themeZoom,
              bgcolor: getVolColor(
                week.volatility,
                filtVol[0],
                filtVol[1],
                palette
              ),
              borderRadius: 2,
              border:
                today >= week.start && today <= week.end
                  ? '2px solid #3f51b5'
                  : '1px solid #bdbdbd',
              p: 2,
              cursor: 'pointer',
              position: 'relative',
            }}
            onClick={() => onCellClick(week)}
            onMouseOver={(e) => onCellHover(e, week)}
            onMouseLeave={onCellLeave}
          >
            <Typography fontWeight="bold">
              {startEndString(week.start, week.end)}
            </Typography>
            <Typography fontSize={15} color={getPerfColor(week.perf)}>
              Perf: {week.perf} % {getPerfArrow(week.perf)}{' '}
            </Typography>
            {/* Weekly bar chart for liqudity */}
            <Box
              sx={{
                width: '88%',
                m: '0.5em auto',
                height: 14,
                bgcolor: '#fafafa',
                borderRadius: 2,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  width: `${Math.min(
                    (week.liquidity / (10000 * week.days.length)) * 100,
                    100
                  )}%`,
                  bgcolor:
                    week.liquidity > 48000
                      ? '#0288d1'
                      : week.liquidity > 24000
                      ? '#fff59d'
                      : '#e0e0e0',
                  height: '100%',
                  borderRadius: 1,
                }}
              />
              {week.liquidity > 48000 && (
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
            <Typography variant="caption">MA7: {week.ma7}</Typography>
          </Box>
        ))}
      </Box>
    </motion.div>
  );
}
