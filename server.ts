import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-change-in-prod';
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.use(express.json({ limit: '10mb' }));
  app.use(cookieParser());

  // --- API ROUTES ---

  // Productos (Público)
  app.get('/api/productos', async (req, res) => {
    try {
      const { categoria, q } = req.query;
      const where: any = {};
      
      if (categoria) where.categoria = String(categoria);
      if (q) {
        where.nombre = { contains: String(q) };
      }

      const productos = await prisma.producto.findMany({
        where
      });
      res.json(productos);
    } catch (error) {
      console.error('Error al obtener productos:', error);
      res.status(500).json({ error: 'Error al obtener productos' });
    }
  });

  app.get('/api/productos/:id', async (req, res) => {
    try {
      const producto = await prisma.producto.findUnique({
        where: { id: req.params.id }
      });
      if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
      res.json(producto);
    } catch (error) {
      console.error('Error al obtener producto:', error);
      res.status(500).json({ error: 'Error al obtener producto' });
    }
  });

  // Validar Cupón
  app.post('/api/cupones/validar', async (req, res) => {
    try {
      const { codigo } = req.body;
      const cupon = await prisma.cupon.findUnique({ where: { codigo } });
      
      if (!cupon || !cupon.activo) {
        return res.status(400).json({ error: 'Cupón inválido o expirado' });
      }
      
      res.json({ descuento: cupon.descuento });
    } catch (error) {
      res.status(500).json({ error: 'Error al validar cupón' });
    }
  });

  // Checkout (Crear Pedido)
  app.post('/api/checkout', async (req, res) => {
    try {
      const { 
        nombre, 
        email, 
        telefono,
        items, 
        metodoPago, 
        cuponCodigo 
      } = req.body;
      
      // Iniciar transacción
      const resultado = await prisma.$transaction(async (tx) => {
        let total = 0;
        const detallesData = [];

        for (const item of items) {
          const producto = await tx.producto.findUnique({ where: { id: item.productoId } });
          if (!producto) throw new Error(`Producto ${item.productoId} no encontrado`);
          if (!producto.hayStock) throw new Error(`Producto ${producto.nombre} sin stock`);
          
          total += producto.precio * item.cantidad;
          detallesData.push({
            productoId: producto.id,
            cantidad: item.cantidad,
            precio: producto.precio
          });
        }

        // Aplicar cupón si existe
        if (cuponCodigo) {
          const cupon = await tx.cupon.findUnique({ where: { codigo: cuponCodigo } });
          if (cupon && cupon.activo) {
            total = total - (total * (cupon.descuento / 100));
          }
        }

        const estado = (metodoPago === 'yape' || metodoPago === 'plin') ? 'PENDIENTE' : 'COMPLETADO';

        // Crear pedido
        const pedido = await tx.pedido.create({
          data: {
            nombre,
            email,
            telefono,
            montoTotal: total,
            metodoPago,
            estado,
            detalles: {
              create: detallesData
            }
          },
          include: {
            detalles: {
              include: {
                producto: true
              }
            }
          }
        });

        return { pedido };
      });

      res.json({ 
        mensaje: 'Pedido procesado con éxito', 
        pedido: resultado.pedido
      });

    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Subir comprobante (Yape/Plin)
  app.post('/api/pedidos/:id/comprobante', async (req, res) => {
    try {
      const { id } = req.params;
      const { comprobanteUrl } = req.body;
      
      if (!comprobanteUrl) {
        return res.status(400).json({ error: 'Comprobante requerido' });
      }

      const pedido = await prisma.pedido.update({
        where: { id },
        data: { 
          estado: 'VALIDANDO',
          comprobanteUrl
        }
      });

      res.json({ success: true, pedido });
    } catch (error) {
      console.error('Error actualizando comprobante:', error);
      res.status(500).json({ error: 'Error al actualizar comprobante' });
    }
  });

  // --- ADMIN ROUTES ---

  app.post('/api/admin/login', async (req, res) => {
    const { email, password } = req.body;
    const admin = await prisma.usuarioAdmin.findUnique({ where: { email } });
    
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign({ id: admin.id }, JWT_SECRET, { expiresIn: '1d' });
    res.cookie('admin_token', token, { 
      httpOnly: true, 
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax'
    });
    res.json({ success: true });
  });

  app.post('/api/admin/logout', (req, res) => {
    res.clearCookie('admin_token', {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax'
    });
    res.json({ success: true });
  });

  // Middleware de autenticación admin
  const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const token = req.cookies.admin_token;
    if (!token) return res.status(401).json({ error: 'No autorizado' });
    
    try {
      jwt.verify(token, JWT_SECRET);
      next();
    } catch (e) {
      res.status(401).json({ error: 'Token inválido' });
    }
  };

  app.get('/api/admin/dashboard', requireAdmin, async (req, res) => {
    const totalVentas = await prisma.pedido.aggregate({ _sum: { montoTotal: true } });
    const totalPedidos = await prisma.pedido.count();
    const productosActivos = await prisma.producto.count({ where: { hayStock: true } });

    res.json({
      ventas: totalVentas._sum.montoTotal || 0,
      pedidos: totalPedidos,
      productosActivos
    });
  });

  app.get('/api/admin/pedidos', requireAdmin, async (req, res) => {
    const pedidos = await prisma.pedido.findMany({
      orderBy: { createdAt: 'desc' },
      include: { detalles: { include: { producto: true } } }
    });
    res.json(pedidos);
  });

  app.post('/api/admin/productos', requireAdmin, async (req, res) => {
    const producto = await prisma.producto.create({ data: req.body });
    res.json(producto);
  });




  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`El puerto ${PORT} ya esta en uso. Prueba con: PORT=${PORT + 1} HMR_PORT=24679 npm run dev`);
      process.exit(1);
    }

    throw error;
  });
}

startServer();
