# Guía de Despliegue (App Online)

Para que tu aplicación tenga una **URL (ej. https://holcim-seguridad.vercel.app)** y pueda usarse en línea, debe ser "hospedada" en un servidor. Aquí tienes las mejores opciones gratuitas y profesionales:

## Opción 1: Vercel (La más fácil)
Ideal para subir los archivos rápidamente sin usar comandos técnicos.
1. Ve a [Vercel.com](https://vercel.com).
2. Crea una cuenta gratuita.
3. Arrastra y suelta la carpeta de tu proyecto (`electric-universe`) en el área de importación.
4. **¡Listo!** Te dará una URL pública al instante.

## Opción 2: GitHub Pages
Ideal si quieres llevar un control de versiones profesional del código.
1. Sube tu código a un repositorio en GitHub.
2. En los **Settings** del repositorio, activa "GitHub Pages".
3. Tu app estará disponible en `https://tu-usuario.github.io/tu-repo`.

---

## ⚠️ Nota Importante sobre los Datos
Actualmente, la aplicación usa **IndexedDB (Almacenamiento Local)**:
- **Lo que significa**: Los datos (registros de visitantes, inducciones) se guardan **dentro del navegador del celular o computadora** que se esté usando.
- **Limitación**: Si abres la URL en el Celular A, no verás los datos registrados en el Celular B. Cada dispositivo tiene su propia base de datos.

### ¿Necesitas una Base de Datos Centralizada?
Si quieres que **todos los oficiales de seguridad vean lo mismo en tiempo real** desde cualquier dispositivo, necesitamos conectar la aplicación a un servicio de base de datos en la nube (como **Firebase** o **Supabase**).

**¿Deseas que implementemos una base de datos centralizada (Firebase) para que todos compartan la misma información?**
