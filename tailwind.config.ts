import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F9F1E8',
        ink: '#1A1A1A',
        packet: {
          request: '#F4A261',
          response: '#8FCF86',
        },
        zone: {
          home: '#FDE9D2',
          dns: '#FBF0C8',
          isp: '#DFF1EE',
          internet: '#ECE8E1',
          datacenter: '#E4EBFA',
        },
      },
    },
  },
  plugins: [],
};

export default config;
