const config = {
  displayName: '@org/api',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',

  transform: {
    '^.+\\.[tj]s$': [
      '@swc/jest',
      {
        sourceMaps: true,

        jsc: {
          target: 'es2022',

          parser: {
            syntax: 'typescript',
            decorators: true,
          },

          transform: {
            legacyDecorator: true,
            decoratorMetadata: true,
          },

          keepClassNames: true,
        },

        module: {
          type: 'commonjs',
        },
      },
    ],
  },

  moduleFileExtensions: ['js', 'ts'],

  coverageDirectory: '../../coverage/apps/api',
};

module.exports = config;
