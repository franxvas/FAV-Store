import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Crear admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  await prisma.usuarioAdmin.upsert({
    where: { email: 'admin@favtech.com' },
    update: {},
    create: {
      email: 'admin@favtech.com',
      password: adminPassword,
    },
  });

  // Crear productos
  const p1 = await prisma.producto.create({
    data: {
      nombre: 'Windows 11 Pro',
      descripcion: 'Licencia original de Windows 11 Pro para 1 PC. Activación permanente.',
      precio: 129.99,
      categoria: 'Windows',
      imagenUrl: 'W',
    },
  });

  const p2 = await prisma.producto.create({
    data: {
      nombre: 'Office 365 Pro Plus',
      descripcion: 'Suscripción anual para Office 365 Pro Plus. Incluye Word, Excel, PowerPoint, etc.',
      precio: 189.99,
      categoria: 'Office',
      imagenUrl: 'O',
    },
  });

  const p3 = await prisma.producto.create({
    data: {
      nombre: 'ESET NOD32 Antivirus',
      descripcion: 'Protección esencial contra malware y phishing por 1 año.',
      precio: 45.00,
      categoria: 'Antivirus',
      imagenUrl: 'E',
    },
  });

  // Crear cupón
  await prisma.cupon.create({
    data: {
      codigo: 'FAV10',
      descuento: 10,
    },
  });

  console.log('Seed completado!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
