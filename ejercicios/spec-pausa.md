# Spec: Pausa temporal de suscripción

## Contexto
Algunos socios del club avisan de forma manual (por mensaje) de que este mes no quieren café porque se van de vacaciones o porque todavía les queda café de envíos anteriores. Llevar ese control a mano genera errores y pérdida de tiempo. Se necesita que el propio socio pueda pausar su suscripción de forma temporal y reactivarla sin tener que darse de baja definitiva.

## Objetivo
Permitir que un socio con sesión iniciada pause su suscripción mensual por un periodo definido y vuelva a activarla cuando lo necesite desde su área de socio, sin intervención manual del equipo.

## Requisitos
1. Solo un usuario autenticado puede consultar, pausar o reanudar la suscripción asociada a su propia ficha de socio (`clientes`).
2. La pausa se puede solicitar por 1, 2 o 3 meses completos, y se aplica a partir del próximo ciclo de envío pendiente (nunca sobre envíos ya preparados o enviados).
3. Mientras la suscripción esté en estado `pausada`, el socio no recibirá nuevos cargos ni envíos mensuales programados.
4. El socio puede reanudar su suscripción antes de que termine el plazo; si no lo hace antes, la suscripción pasa automáticamente a `activa` al cumplirse el periodo de pausa elegido.
5. En el área de socio (`/club/perfil`), si la suscripción está pausada se mostrará su estado actual, la fecha estimada de reactivación y la opción de reanudar.

## Criterios de aceptación
- Si un usuario no autenticado intenta pausar o reanudar una suscripción, entonces recibe una respuesta de no autorizado (401) o es redirigido a `/login`.
- Si un socio autenticado con suscripción `activa` elige una pausa válida (1, 2 o 3 meses), entonces su suscripción pasa a `pausada`, se guarda la fecha de fin de pausa y se refleja en su perfil.
- Si se envía una duración no válida (por ejemplo 0, 6 o un texto), entonces el sistema rechaza la petición con error de validación (400).
- Si un socio intenta aplicar una pausa estando ya pausado con la misma configuración duplicada, entonces el sistema rechaza o bloquea la acción con un mensaje claro.
- Si un socio con suscripción `pausada` pulsa en reanudar, entonces su estado vuelve a `activa` y queda listo para el siguiente ciclo.

## Fuera de alcance
- Cambio de plan a uno con más o menos cantidad de café (queda fuera de esta tarea para mantener el alcance acotado).
- Cobros reales, reembolsos o integración con pasarela de pago externa.
- Envío de correos electrónicos o notificaciones push al pausar o reanudar.
```[cite: 7, 12]

