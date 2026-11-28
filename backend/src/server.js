import { createApp } from './app.js';
import { jwtSecret } from './middleware/auth.js';

jwtSecret(); // gagal cepat bila JWT_SECRET belum diatur

const port = Number(process.env.PORT || 3000);
createApp().listen(port, () => {
  console.log(`FinNote API berjalan di http://localhost:${port}`);
});
