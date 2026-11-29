# Mini-informe Semana 9 — Tueste Norte

El agente planteó una estructura clara y conectó rápido las rutas y componentes una vez definido el alcance en la spec.
Como punto débil, asumió rutas relativas tras mover archivos y tendió a ampliar detalles o supuestos si no se acotaban en el plan.
Tuve que corregir importaciones rotas tras reubicar componentes, evitar que quedara JSX dentro de `src/data/cafes.ts` y revisar la separación de datos por `slug` y el control de sesión.
También verifiqué los casos de uso y los comportamientos negativos (como peticiones sin sesión o rutas inexistentes) antes de dar por buena la entrega.
Para la semana 10 volvería a usar el flujo de spec primero, plan previo y commits pequeños.
Lo que cambiaría es revisar con mayor rigor las validaciones, el manejo de errores y los casos límite desde el primer borrador.
