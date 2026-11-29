import React, { forwardRef, useEffect, useState } from 'react';

// Recharts is only needed when a chart is actually rendered. Keeping the
// import dynamic prevents the charting library from becoming part of the
// critical application chunk.
let modulePromise;
const loadRecharts = () => {
  if (!modulePromise) modulePromise = import('recharts');
  return modulePromise;
};

function useRechartsComponent(name) {
  const [Component, setComponent] = useState(null);
  useEffect(() => {
    let active = true;
    loadRecharts().then((mod) => {
      if (active) setComponent(() => mod[name]);
    });
    return () => { active = false; };
  }, [name]);
  return Component;
}

const makeProxy = (name) => forwardRef(function LazyChartPrimitive(props, ref) {
  const Component = useRechartsComponent(name);
  if (!Component) return null;
  return <Component {...props} ref={ref} />;
});

export const ResponsiveContainer = makeProxy('ResponsiveContainer');
export const AreaChart = makeProxy('AreaChart');
export const Area = makeProxy('Area');
export const BarChart = makeProxy('BarChart');
export const Bar = makeProxy('Bar');
export const ComposedChart = makeProxy('ComposedChart');
export const Line = makeProxy('Line');
export const XAxis = makeProxy('XAxis');
export const YAxis = makeProxy('YAxis');
export const Tooltip = makeProxy('Tooltip');
export const CartesianGrid = makeProxy('CartesianGrid');
export const Cell = makeProxy('Cell');
export const RePieChart = makeProxy('PieChart');
export const Pie = makeProxy('Pie');
export const Legend = makeProxy('Legend');
