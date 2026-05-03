'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export const ESGLineChart = ({ data, height = 300 }) => {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis 
          dataKey="year" 
          fontSize={12}
          tickLine={false}
          axisLine={{ stroke: '#94a3b8' }}
        />
        <YAxis 
          fontSize={12}
          tickLine={false}
          domain={[0, 4]}
          axisLine={{ stroke: '#94a3b8' }}
          label={{ value: 'ESG Score', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip 
          contentStyle={{ 
            borderRadius: '8px', 
            border: 'none', 
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            backgroundColor: 'white',
          }} 
        />
        <Legend />
        <Line 
          type="monotone" 
          dataKey="env" 
          stroke="#10b981" 
          strokeWidth={2}
          dot={{ fill: '#10b981', r: 4 }}
          name="Environmental"
        />
        <Line 
          type="monotone" 
          dataKey="soc" 
          stroke="#3b82f6" 
          strokeWidth={2}
          dot={{ fill: '#3b82f6', r: 4 }}
          name="Social"
        />
        <Line 
          type="monotone" 
          dataKey="gov" 
          stroke="#f59e0b" 
          strokeWidth={2}
          dot={{ fill: '#f59e0b', r: 4 }}
          name="Governance"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};