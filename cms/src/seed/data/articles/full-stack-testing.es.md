Las pruebas automatizadas son una parte esencial del desarrollo web moderno, porque permiten escribir código y desplegar a menudo con confianza.
A medida que las herramientas de IA se extienden y las personas participan menos en la escritura del código, es todavía más importante contar con unas pruebas completas.

En este artículo resumo cómo creo que deberíamos plantear las pruebas, centrándome en aplicaciones frontend y full-stack.

## Las pruebas deben reflejar la experiencia del usuario

Las pruebas deben escribirse desde el punto de vista del usuario y saber lo mínimo posible sobre los detalles de implementación.

Es decir, deben reflejar cómo interactuaría un usuario con la aplicación. Por ejemplo:

-   Haz clic en el botón con el texto "Aceptar" y el modal debería cerrarse
    -   **NO**: Al hacer clic en el botón con el ID "submit-button", el modal debería cerrarse
    -   **NO**: Al hacer clic en el botón, se llama a una función `closeModal` o se despacha una acción
    -   **NO**: Al hacer clic en el botón, se llama a la función `modalMock.close`

Así, las pruebas resisten los cambios en los detalles de implementación: se puede refactorizar el componente sin tener que actualizar las pruebas.

Si tienes que simular (mockear) detalles de implementación, estás acoplando las pruebas a la implementación, y fallarán cuando esta cambie.

-   Solo deberían simularse las peticiones de red, las bases de datos, la aleatoriedad, el tiempo y los sistemas de terceros.
-   No simules detalles de implementación de tu propio código, como funciones, componentes o clases.
-   Evita simular bibliotecas de terceros salvo que sea imprescindible, porque eso ata las pruebas a la implementación concreta de esa biblioteca.

Si tienes que cambiar las pruebas cada vez que cambias la implementación, esas pruebas no te dan ninguna confianza en que el cambio sea seguro: solo son una carga de mantenimiento que frena el desarrollo.

## Prioriza las pruebas de integración sobre las unitarias

Las pruebas de integración cubren varios componentes o partes de la aplicación funcionando juntos, en lugar de probar un único componente o función de forma aislada.

Es mejor escribir pruebas para el componente de más alto nivel posible que para cada componente y función por separado.

Esto enlaza con la idea anterior: permite refactorizar sin tener que actualizar las pruebas.

Y si tienes pruebas de funciones puras de bajo nivel cuya lógica ya está cubierta por las pruebas de un componente de más alto nivel, deberías borrarlas: solo son una carga de mantenimiento.

> "A mucha gente le aterra tirar pruebas, pero deberías hacerlo si no te aportan nada. Si lo mismo se prueba de varias maneras, eso es acoplamiento, y el acoplamiento tiene un coste."
>
> _Kent Beck - [https://martinfowler.com/articles/is-tdd-dead/](https://martinfowler.com/articles/is-tdd-dead/)_

## La velocidad de las pruebas es fundamental

Las pruebas tienen que ejecutarse rápido; si no, los desarrolladores no las ejecutarán como parte de su flujo de trabajo.

Ejecutar las pruebas de una funcionalidad concreta o de un cambio pequeño debería llevar segundos en una máquina local.

Ejecutar todas las pruebas debería llevar como mucho 10 minutos.

Por eso es importante que la mayoría de las pruebas sean de integración o unitarias, y que no necesiten un navegador o un servidor completos.

Reserva las pruebas end-to-end para los recorridos críticos del usuario.

## Clasificar las pruebas por tipo no es importante

Es habitual clasificar las pruebas por tipo: unitarias, de componente, de integración, de humo, end-to-end, etc.

Nadie parece ponerse de acuerdo sobre qué es exactamente una "unidad" frente a un "componente", ni sobre a qué nivel una prueba pasa a ser "de integración".

Por ejemplo, una prueba de un componente de React que renderiza otros componentes:

-   Hay quien dice que es una prueba unitaria, porque es una sola cosa que puedes construir en una línea, con una única interfaz y unas salidas (los botones y el texto renderizados).
-   Hay quien dice que es una prueba de componente, porque estás renderizando un componente y no es lógica pura (hay interfaz, estado, el framework de React, etc.).
-   Hay quien dice que es una prueba de integración, porque estás combinando varios componentes en otro sistema.

Creo que intentar ponerse de acuerdo en el nombre es una pérdida de tiempo. Me da igual qué etiqueta le pongas a esta prueba. No cambia cómo se escribe: simplemente hazla lo más centrada en el usuario que puedas.

## La estabilidad de las pruebas es crucial

Las pruebas deben ser estables y no fallar de forma intermitente. Las pruebas inestables minan la confianza en el conjunto de pruebas y frenan el desarrollo.

Para las pruebas end-to-end, toda tu infraestructura (frontend, APIs y bases de datos) debería poder desplegarse en un stack de Docker, para que las pruebas sean siempre consistentes.

Cualquier dependencia que no pueda incluirse en el stack (por ejemplo, APIs de terceros) debería simularse.

-   Plantéate escribir pruebas de contrato para esas dependencias simuladas, que comprueben que se ajustan a la API esperada.

## Usa el desarrollo guiado por pruebas (casi siempre)

El desarrollo guiado por pruebas (TDD) consiste en escribir las pruebas antes que el código que implementa la funcionalidad.

Es una forma estupenda de asegurarse de que las pruebas se escriben desde el punto de vista del usuario y no dependen de los detalles de implementación.

También garantiza una buena cobertura, porque escribes pruebas para cada funcionalidad a medida que la implementas.

### Casos ideales para TDD

-   Corregir un error
-   Funciones puras (sobre todo bibliotecas de utilidades, o paquetes y bibliotecas con API pública, por ejemplo una biblioteca de tests A/B)
-   Componentes de interfaz (bien definidos) con especificaciones de diseño
-   Endpoints de API
    -   En realidad, esto se extiende a cualquier cosa con entradas y salidas bien definidas: simula lo mínimo posible (no simules bibliotecas de terceros; sí las peticiones de red)

### Cuándo no usar TDD

-   Componentes de interfaz experimentales o prototipos
    -   Si tenemos una idea aproximada de cómo funcionará algo pero queremos probar cosas, no es práctico hacer TDD: escribir pruebas de la lógica antes de escribir nada de interfaz puede llevar a una implementación demasiado compleja. En este caso, es mejor experimentar primero con los componentes y el flujo de la interfaz (con manejadores vacíos o con una lógica muy básica), después escribir pruebas a nivel de interfaz para la lógica y, por último, implementarla. Así se consigue el mismo resultado: buena cobertura y pruebas de alto nivel que no están atadas a los detalles de implementación.
-   Desarrollo exploratorio o pruebas de concepto
    -   TDD te obliga a decidir de antemano la interfaz que tendrá una solución, y eso no es lo que queremos cuando exploramos rápidamente varias soluciones posibles a un problema.
    -   En este caso no queremos limitar nuestra capacidad de experimentar rápido con distintas ideas.
-   Herramientas y scripts
    -   A menudo se escriben scripts o herramientas de ayuda para los desarrolladores, para generar documentación, informes, etc. Suelen ser alguna variante de "leer archivos del sistema de archivos, extraer información y escribir archivos nuevos", y como dependen tanto del sistema de archivos, escribir pruebas para ellos sería demasiado engorroso; y mientras sean solo de uso interno y no un sistema en producción, no aportarían mucho. Si tienen una lógica complicada, puede que escriba pruebas para esas funciones, pero no para la lectura y escritura de archivos.

### Cuidado con llevar TDD demasiado lejos

Hay quien sigue el enfoque "rojo-verde-refactorizar" de forma demasiado estricta: escribe pruebas muy pequeñas y después una lógica mínima para cada una, sin pararse a pensar en el panorama general ni en la flexibilidad para cambios futuros.
Es mejor escribir pruebas de alto nivel centradas en el comportamiento y los resultados para el usuario, y no en funciones y componentes individuales.
