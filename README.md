# Noi GNC SRL — Landing Page & Sistema de Gestión (CRM + ERP)

Sitio web mobile-first en español rioplatense y panel administrativo privado (`/admin`) para **Noi GNC SRL** (Necochea, Buenos Aires, Argentina).

## Stack Técnico
- **Next.js 14 (App Router)** + **TypeScript** + **Tailwind CSS**
- **Prisma ORM** + **SQLite** (listo para migrar a PostgreSQL cambiando `provider` en `prisma/schema.prisma`)
- **NextAuth.js** (Credentials + `bcryptjs` + middleware en `/admin/*`)
- **Framer Motion**, **Embla Carousel**, **Recharts**, **FullCalendar**, **date-fns (es)**, **Lucide Icons**

## Instalación y puesta en marcha

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno copiando `.env.example` a `.env`:
```bash
cp .env.example .env
```
Variables principales:
- `DATABASE_URL="file:./dev.db"`
- `NEXTAUTH_SECRET="tu-secreto-seguro"`
- `NEXTAUTH_URL="http://localhost:3000"`

3. Crear la base de datos y cargar los datos de ejemplo (`seed`):
```bash
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

4. Comandos principales:
- `npm run dev`: inicia el servidor de desarrollo en `http://localhost:3000`
- `npm run build`: compila la aplicación para producción
- `npm run start`: inicia la aplicación compilada

## Credenciales iniciales del Admin
- **URL:** `/admin/login`
- **Email:** `admin@noignc.com.ar`
- **Contraseña:** `NoiGnc2026!`
> **Importante:** Cambiar la contraseña inicial desde `/admin/configuracion` al poner el sistema en producción.

## Cómo personalizar contenido
- **Logo y video del Hero:** reemplazar `public/logo.png` y `public/images/hero.mp4`.
- **Datos del negocio, dirección, WhatsApp, requisitos y horarios:** editar `lib/config.ts` (buscar comentarios `TODO` para confirmar dirección exacta, lista completa de requisitos y horarios de atención).
- **Reseñas:** editar `lib/reviews.ts` (arranca vacío; la sección se oculta automáticamente mientras no haya reseñas reales).
- **Servicios y vigencias:** gestionar desde `/admin/servicios` (los servicios públicos aparecen automáticamente en el carrusel y en el filtro de consultas de la landing). Confirmar `validityMonths` según normativa vigente.
