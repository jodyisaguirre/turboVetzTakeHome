const config = {
  displayName: '@org/data',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': [
      '@swc/jest',
      {
        jsc: {
          target: 'es2022',
        },
        module: {
          type: 'commonjs',
        },
      },
    ],
  },
  moduleFileExtensions: ['js', 'ts'],
  coverageDirectory: '../../coverage/libs/data',
};

module.exports = config;
