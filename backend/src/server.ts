import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import productRoutes from './routes/product.routes';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

// Middlewares
app.use(cors()); // Allows cross-origin requests from the frontend
app.use(express.json({ limit: '10mb' })); // Parses incoming JSON requests, with a limit for base64 images

// API Routes
app.use('/api', productRoutes);

app.listen(port, () => {
  console.log(`Backend server is running at http://localhost:${port}`);
});
