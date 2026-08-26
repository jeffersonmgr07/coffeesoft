# Backlog priorizado

## Próximo incremento

- CRUD de sucursales, terminales y usuarios con asignación múltiple.
- CRUD de categorías, productos, variantes y modificadores.
- Ticket imprimible.
- Paginación e índices de repositorio.
- Rutina de limpieza de sesiones expiradas.

## Fase 2

- Recetas versionadas.
- Ingredientes, unidades y conversiones.
- Stock por sucursal, lotes, vencimientos y mermas.
- Compras y proveedores.

## Fase 3

- Clientes, puntos, niveles, recompensas y campañas.

## Riesgos técnicos

- Sheets no ofrece transacciones ACID entre varias hojas.
- Locks globales reducen concurrencia.
- El volumen deberá activar migración antes de alcanzar límites físicos.
- El modo offline robusto requiere arquitectura adicional.

