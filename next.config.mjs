import withPWA from 'next-pwa';

const isDev = process.env.NODE_ENV !== 'production';
const pwaOptions = {
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: isDev,
};

const baseConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
  pwa: pwaOptions,
};

const pwaConfig = withPWA(baseConfig);
const { pwa, ...nextConfig } = pwaConfig;

export default {
  ...nextConfig,
  webpack(config, options) {
    if (typeof pwaConfig.webpack === 'function') {
      return pwaConfig.webpack.call(this, config, {
        ...options,
        config: {
          ...options.config,
          pwa: pwaOptions,
        },
      });
    }
    return config;
  },
};
