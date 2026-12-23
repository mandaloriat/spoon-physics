import { plot } from '/shared/time-plot.js';
import { t } from '/shared/i18n.js';

export function flightPlots({ short, end, points, baseline, seek, speed }) {
  const chart = (id, key) => {
    document.getElementById(id + 'Label').textContent = t(`flight.${key}`);
    const traces = [{ data: points, key, style: 'signal' }];
    if (points !== baseline) traces.unshift({ data: baseline, key, style: 'reference' });
    return plot(id, traces, end, seek, key === 'speed' ? speed : 0);
  };
  return [
    chart('first', short ? 'q' : 'height'),
    chart('second', short ? 'alpha' : 'speed'),
    plot(
      'input',
      [
        { data: points, key: 'pilot', style: 'reference', steps: 'pilot' },
        { data: points, key: 'elevator', style: 'signal', steps: 'pilot' },
      ],
      end,
      seek,
    ),
    plot(
      'modes',
      [
        { data: points, key: 'fast', style: 'signal' },
        { data: points, key: 'slow', style: 'slow' },
      ],
      end,
      seek,
    ),
  ];
}
