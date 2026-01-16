export default () => ({
  port: Number.parseInt(process.env.PORT || '3000', 10),
  database: {
    DATABASE_URL: process.env.DATABASE_URL,
  },
});
