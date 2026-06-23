import withPWA from 'next-pwa';

const isDev = process.env.NODE_ENV !== 'production';

const nextConfig = withPWA({
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
  pwa: {
    dest: 'public',
    register: true,
    skipWaiting: true,
    disable: isDev,
  },
});

export default nextConfig;
