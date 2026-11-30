module.exports = {
  testEnvironment: 'jsdom',

  transform: {
    '^.+\\.[jt]sx?$': [
      'babel-jest',
      {
        presets: [
          ['@babel/preset-env', {
            targets: { node: 'current' },
          }],
          ['@babel/preset-react', {
            runtime: 'automatic',
          }],
          '@babel/preset-typescript',
        ],
        plugins: [
          require.resolve('./jest.env.cjs'),
        ],
      },
    ],
  },

  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/main.tsx',
    '!src/vite-env.d.ts',
    '!src/types/**',
  ],

  coverageDirectory: 'coverage',
};