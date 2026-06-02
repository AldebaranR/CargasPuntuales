# Simulador de Cargas Eléctricas Puntuales

## Descripción

Este proyecto es una aplicación web desarrollada con HTML, CSS y JavaScript que permite simular un sistema de cargas eléctricas puntuales en una y dos dimensiones.

El simulador calcula:

- Fuerza eléctrica entre cargas mediante la Ley de Coulomb.
- Fuerzas individuales sobre una carga seleccionada.
- Fuerza neta mediante el principio de superposición.
- Campo eléctrico en puntos definidos por el usuario.
- Componentes vectoriales Fx, Fy, Ex y Ey.
- Magnitud y dirección de fuerzas y campos.

También incluye una visualización gráfica del sistema con cargas positivas, cargas negativas, vectores de fuerza y vectores de campo eléctrico.

## Lenguajes y librerías utilizadas

- HTML5
- CSS3
- JavaScript
- Canvas API de HTML5

No se utilizaron librerías externas.

## Instrucciones de ejecución

1. Descargar o copiar los archivos del proyecto:
   - `index.html`
   - `styles.css`
   - `script.js`

2. Colocar los tres archivos en la misma carpeta.

3. Abrir el archivo `index.html` en un navegador web.

No se requiere instalación adicional.

## Fórmulas implementadas

### Ley de Coulomb

F = k |q1 q2| / r²

Donde:

- F es la fuerza eléctrica.
- q1 y q2 son las cargas eléctricas.
- r es la distancia entre cargas.
- k = 8.99 × 10⁹ N·m²/C².

### Fuerza vectorial

La fuerza sobre una carga se calcula por componentes:

Fx = F cos(θ)  
Fy = F sin(θ)

También se usa la forma vectorial para obtener correctamente dirección y sentido.

### Campo eléctrico

E = k |q| / r²

El campo total se obtiene por superposición:

E_total = Σ Ei

## Casos de prueba incluidos

El simulador incluye tres botones de prueba:

### Caso 1D

Dos cargas sobre el eje x:

- q1 = 2 μC en x = -1 m
- q2 = -4 μC en x = 2 m

Permite observar una interacción atractiva entre cargas de signo contrario.

### Caso 2D

Tres cargas en el plano cartesiano:

- q1 = 3 μC en (-2, 1)
- q2 = -2 μC en (2, 1)
- q3 = 1 μC en (0, -2)

Permite analizar componentes rectangulares de fuerza y fuerza neta.

### Caso de campo eléctrico

Tres cargas y tres puntos de observación:

- q1 = 5 μC en (-2, 0)
- q2 = -5 μC en (2, 0)
- q3 = 2 μC en (0, 2)

Puntos:

- P1 = (0, 0)
- P2 = (0, 3)
- P3 = (3, -1)

Permite observar cómo el campo eléctrico depende de la posición y de la distribución de cargas.

## Interpretación física

Las cargas del mismo signo se repelen y las cargas de signo contrario se atraen. La fuerza eléctrica aumenta cuando las cargas tienen mayor magnitud y disminuye cuando aumenta la distancia entre ellas, debido a que depende inversamente del cuadrado de la distancia.

La fuerza neta sobre una carga se obtiene sumando vectorialmente todas las fuerzas individuales. Esto es necesario porque las fuerzas tienen magnitud, dirección y sentido.

El campo eléctrico representa la fuerza que experimentaría una carga de prueba positiva colocada en un punto del espacio. A diferencia de la fuerza eléctrica, el campo no depende de la carga de prueba, sino únicamente de las cargas que generan el campo.