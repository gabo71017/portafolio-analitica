# Paleta del portafolio — fundamentos y auditoría

Auditoría 2026-12-17. Criterio: colores corporativos apagados, armónicos entre sí,
que no duelan los ojos sobre fondo hueso, con contraste WCAG 2.1 AA para texto
normal (≥ 4,5:1) en todos los usos de texto (kicker, enlaces, KPI, botón activo
con texto blanco encima).

## Base editorial

| Rol | Hex | Uso | Contraste vs. hueso |
|---|---|---|---|
| Papel (fondo) | `#faf9f5` | Fondo general; hueso cálido, menos fatiga que blanco puro | — |
| Tinta | `#1a1d21` | Texto principal, reglas | 16,05:1 |
| Texto secundario | `#33373d` | Entradilla, pasos | 11,36:1 |
| Atenuado | `#5c6066` | Notas, pies, etiquetas | 6,00:1 |
| Línea | `#d9d6cc` | Bordes y reglas finas (decorativo) | — |
| Superficie | `#ffffff` | Herramienta, gráficas, código | — |

## Un color corporativo por proyecto

Armonía: los cinco acentos comparten luminosidad HSL entre 30–44 % y saturación
apagada (43–70 %), es decir, misma "familia" de intensidad; ninguno es neón ni
compite con otro. El color se usa con disciplina: kicker, cifra, barra activa,
botón seleccionado y enlaces; nunca como fondo de página. El rojo de logística
es solo acento, sin fondo rojo.

| Proyecto | Hex | Tono/Sat/Lum | vs. hueso | vs. blanco | Blanco encima |
|---|---|---|---|---|---|
| Telecom (azul) | `#1f5fa8` | 212° / 69 % / 39 % | 6,11:1 | 6,44:1 | 6,44:1 |
| Salud (verde) | `#1e7a4c` | 150° / 61 % / 30 % | 5,05:1 | 5,33:1 | 5,33:1 |
| Manufactura (naranja) | `#a85a1e` | 26° / 70 % / 39 % | 4,81:1 | 5,06:1 | 5,06:1 |
| Retail (morado) | `#6b3fa0` | 267° / 43 % / 44 % | 7,01:1 | 7,38:1 | 7,38:1 |
| Logística (rojo acento) | `#b3352c` | 4° / 61 % / 44 % | 5,76:1 | 6,07:1 | 6,07:1 |

Todos cumplen AA (≥ 4,5:1) como texto sobre hueso y blanco, y con texto blanco
encima en el botón activo.

## Ajuste realizado en la auditoría

- **Naranja de manufactura:** `#c25e10` → `#a85a1e`. El original tenía saturación
  85 % (el único chillón del conjunto, desentonaba) y contraste 4,07:1 sobre
  hueso, por debajo de AA para texto. El nuevo baja a 70 % de saturación, en
  línea con los demás, y sube a 4,81:1 / 5,06:1. Mantiene identidad naranja.
- Los otros cuatro acentos ya cumplían AA y armonía; no se tocaron.
- Neutros de gráfica (`#e2ded2`, `#b9b3a2`, `#c9c5b8`) son decorativos
  (barras inactivas, bigotes de IC) y no portan texto.

## Reglas de uso

1. Un solo acento por página; la portada los muestra solo en número y cifra.
2. Nada de fondos de color saturado; el papel hueso manda.
3. Texto siempre en tinta o acento auditado; atenuado solo para texto ≥ 13 px
   secundario (6,00:1, cumple AA).
4. Si se agrega un proyecto, su color debe caer en luminosidad 30–44 %,
   saturación ≤ 70 % y contraste ≥ 4,5:1 sobre `#faf9f5`.
