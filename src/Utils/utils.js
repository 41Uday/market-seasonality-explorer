import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { ASSETS, PERF_COLORS, VOL_COLORS } from '../constants/constants';

export const exportCalendarToPDF = async () => {
  const input = document.getElementById('calendar-pdf-target');
  if (!input) {
    console.error('Calendar element not found');
    return;
  }

  try {
    const canvas = await html2canvas(input, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#fff', // ensures white bg
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('landscape', 'mm', 'a4');

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('calendar-export.pdf');
  } catch (error) {
    console.error('PDF export failed:', error);
  }
};

// get getVolColor

export function getVolColor(
  val,
  volMin = 0.5,
  volMax = 4,
  // paWlette = VOL_COLORS,
  palette
) {
  // Simple interpolation
  if (val < 1.5) return palette?.low;
  if (val < 3) return palette?.med;
  return palette?.high;
}

// getPerf color
export function getPerfColor(perf) {
  if (perf > 1) return PERF_COLORS.pos;
  if (perf < -1) return PERF_COLORS.neg;
  return PERF_COLORS.neu;
}

//getPerfArrow
export function getPerfArrow(perf) {
  if (perf > 1) return '▲';
  if (perf < -1) return '▼';
  return '▬';
}

export function startEndString(start, end) {
  return `${start?.toLocaleDateString()} 2→ ${end?.toLocaleDateString()}`;
}

// Export utility: converts data to CSV
export function exportCSV(data, timeframe) {
  let fields = [
    'date',
    'volatility',
    'liquidity',
    'perf',
    'ohlc.open',
    'ohlc.high',
    'ohlc.low',
    'ohlc.close',
    'ma7',
    'rsi',
    'vix',
  ];
  let header = fields.join(',') + '\n';
  let rows = data.map((d) =>
    fields
      .map((f) => {
        if (f.startsWith('ohlc.')) return d.ohlc[f.split('.')[1]];
        if (f === 'date')
          return (
            d.date?.toISOString().slice(0, 10) ||
            d.start?.toISOString().slice(0, 10)
          );
        return d[f] ?? '';
      })
      .join(',')
  );
  let csv = header + rows.join('\n');
  let blob = new Blob([csv], { type: 'text/csv' });
  let url = URL.createObjectURL(blob);
  let a = document.createElement('a');
  a.href = url;
  a.download = `market_seasonality_${timeframe}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getRandomFloat(min, max, decimals = 2) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

export function generateCalendarData({
  month = new Date().getMonth(),
  year = new Date().getFullYear(),
  asset = 'BTCUSDT',
}) {
  const first = new Date(year, month, 1);
  const totalDays = new Date(year, month + 1, 0).getDate();
  // Create every day's data
  let arr = [];
  for (let d = 1; d <= totalDays; d++) {
    let volatility = getRandomFloat(0.5, 4); // sample stdev
    let volume = getRandomFloat(100, 10000);
    let perf = getRandomFloat(-5, 5);
    let liqLvl = Math.floor(volume > 8000 ? 2 : volume > 4000 ? 1 : 0);
    let assetName = ASSETS?.find((a) => a.id === asset)?.name || asset;
    arr.push({
      date: new Date(year, month, d),
      day: d,
      volatility,
      liquidity: volume,
      perf, // %
      liqLvl,
      ohlc: {
        open: getRandomFloat(100, 120),
        high: getRandomFloat(120, 130),
        low: getRandomFloat(90, 99),
        close: getRandomFloat(100, 130),
      },
      asset: assetName,
      ma7: getRandomFloat(100, 130),
      rsi: getRandomFloat(30, 70),
      vix: getRandomFloat(10, 40),
    });
  }
  return arr;
}

export function aggregateWeekly(data) {
  // group days by Monday-starting week
  let weeks = [];
  let week = [];
  for (let i = 0; i < data.length; i++) {
    week.push(data[i]);
    // if Sunday or last, push week
    if (data[i].date.getDay() === 0 || i === data.length - 1) {
      weeks.push([...week]);
      week = [];
    }
  }
  // aggregate
  return weeks.map((days) => {
    let volatility = days.reduce((s, v) => s + v.volatility, 0) / days.length;
    let liquidity = days.reduce((s, v) => s + v.liquidity, 0);
    let perf = days.reduce((s, v) => s + v.perf, 0);
    let ohlc = {
      open: days[0].ohlc.open,
      high: Math.max(...days.map((d) => d.ohlc.high)),
      low: Math.min(...days.map((d) => d.ohlc.low)),
      close: days[days.length - 1].ohlc.close,
    };
    let ma7 = days.reduce((s, v) => s + v.ma7, 0) / days.length;
    let rsi = days.reduce((s, v) => s + v.rsi, 0) / days.length;
    let vix = days.reduce((s, v) => s + v.vix, 0) / days.length;
    return {
      days,
      start: days[0].date,
      end: days[days.length - 1].date,
      volatility,
      liquidity,
      perf,
      ohlc,
      ma7,
      rsi,
      vix,
    };
  });
}

export function aggregateMonthly(data) {
  // summarize the whole month
  let volatility = data.reduce((s, v) => s + v.volatility, 0) / data.length;
  let liquidity = data.reduce((s, v) => s + v.liquidity, 0);
  let perf = data.reduce((s, v) => s + v.perf, 0);
  let ohlc = {
    open: data[0].ohlc.open,
    high: Math.max(...data.map((d) => d.ohlc.high)),
    low: Math.min(...data.map((d) => d.ohlc.low)),
    close: data[data.length - 1].ohlc.close,
  };
  let ma7 = data.reduce((s, v) => s + v.ma7, 0) / data.length;
  let rsi = data.reduce((s, v) => s + v.rsi, 0) / data.length;
  let vix = data.reduce((s, v) => s + v.vix, 0) / data.length;
  return {
    volatility,
    liquidity,
    perf,
    ohlc,
    ma7,
    rsi,
    vix,
    days: data,
  };
}
