# Reflexiones individuales — EcoMarket

> Cada reflexión cubre una parte distinta del proyecto para que queden equilibradas.
> Si la división real del trabajo fue otra, intercambien los nombres: el contenido aplica igual.
> Se recomienda que cada integrante ajuste el apartado **"Qué haría diferente"**, que es el más personal.
> Recordar declarar el uso de IA en la sección correspondiente del informe, como pide la consigna.

---

## Reviglio Nicolás — SOF02321

**Qué aprendí.** Este proyecto fue mi primer contacto real con Spring Boot y el ecosistema Java. Como vengo de JavaScript, la parte del frontend me resultó más familiar, pero el backend me obligó a aprender desde cero la arquitectura en capas —controller, service y repository— y a entender qué responsabilidad tiene cada una. Aprendí a usar JPA/Hibernate para la persistencia, a diseñar una API REST con los códigos de estado HTTP correctos y a usar `BigDecimal` para manejar dinero sin errores de redondeo. Más allá del código, aprendí a resolver problemas de entorno que no aparecen en ningún tutorial: un error de SSL en Maven que solucioné con un truststore local y el levantado de MySQL en un contenedor Docker en lugar de instalarlo en la máquina.

**Qué haría diferente.** Repartiría la carga técnica más temprano entre el grupo y haría más pair programming para que el conocimiento quedara mejor distribuido. También definiría el modelo de datos en conjunto antes de empezar a programar y sumaría algunas pruebas automatizadas sobre la capa de servicios en lugar de validar todo a mano.

**Mi principal aporte.** Lideré la construcción técnica y la integración de la aplicación de punta a punta: la API del backend, el frontend en React que la consume y la conexión entre ambos (resolución de CORS). Dejé el entorno configurado para que el resto del grupo pudiera correrlo (Docker y scripts) y verifiqué el funcionamiento de los endpoints.

---

## Garzón Quintana Conrado — SOF02053

**Qué aprendí.** Trabajar en el modelado de datos y la lógica de negocio del backend me hizo entender cómo JPA/Hibernate mapea las clases de Java a tablas de la base. Aprendí a diseñar la relación entre una orden y sus ítems (uno a muchos) y por qué guardamos el precio del producto como una "foto" en el momento de la compra (`unitPrice`) en vez de leerlo siempre del producto: así, si el precio cambia más adelante, las órdenes ya confirmadas conservan su valor original. También entendí la importancia de calcular el total del pedido en el servidor y no confiar en lo que manda el cliente. Probar la API endpoint por endpoint con Postman me enseñó a leer los códigos de estado HTTP (200, 201, 404, 400) y a verificar que cada operación respondiera lo esperado.

**Qué haría diferente.** Dedicaría más tiempo al inicio a definir el modelo de datos entre todos, en papel, antes de escribir código, para evitar tener que ajustar las entidades más tarde.

**Mi principal aporte.** Trabajé en la capa de datos y en la lógica del backend —el modelado de las entidades y el servicio de órdenes— y en las pruebas de la API con Postman, dejando documentada la colección de endpoints que se incluye en la entrega.

---

## Figueroa Joaquín — SOF02308

**Qué aprendí.** Mi parte principal estuvo en el frontend con React, y ahí aprendí a trabajar exclusivamente con componentes funcionales y hooks. Entendí en la práctica qué hacen `useState` y `useEffect`: el primero para manejar el estado —como el contenido del carrito o los datos de un formulario— y el segundo para pedir datos a la API cuando un componente se monta. Lo que más me ordenó la cabeza fue el flujo de datos unidireccional: el estado del carrito vive en el componente `App` y baja a los hijos por props, mientras que las acciones (agregar, cambiar cantidad, eliminar) suben de vuelta por callbacks. También aprendí a consumir una API REST desde el navegador con `fetch` y a manejar los estados de carga y de error.

**Qué haría diferente.** Separaría algunos componentes en piezas más chicas desde el principio y cuidaría más los estados de error, para que la experiencia sea más clara cuando algo falla.

**Mi principal aporte.** Me encargué de la construcción de la interfaz en React —el catálogo, el carrito, el flujo de confirmación de pedido y el historial de órdenes— y de los estilos de la aplicación.

---

## Pidoux Suppo Felipe — SOF021337

> *Revisar el legajo: tiene un dígito más que el del resto del grupo.*

**Qué aprendí.** Mi aporte se centró en la documentación y la calidad del proyecto, y eso me hizo aprender que un sistema no termina en el código que funciona, sino en poder explicarlo con claridad. Redactar el informe técnico me obligó a entender y poner en palabras la arquitectura en capas, el modelo de datos y las decisiones que tomó el grupo. Armar el diagrama de arquitectura me ayudó a ver el sistema completo: el frontend React consumiendo la API de Spring Boot, y esta comunicándose con la base MySQL. También aprendí qué es el problema de CORS y por qué hay que habilitar el origen del frontend para que el navegador permita la comunicación entre ambas partes, y colaboré probando los endpoints y los casos de error en Postman.

**Qué haría diferente.** Empezaría a documentar en paralelo al desarrollo y no al final, para que la información quede registrada mientras está fresca y no haya que reconstruirla.

**Mi principal aporte.** Trabajé en la documentación del proyecto (informe técnico y README) y en el diagrama de arquitectura, además de colaborar en la verificación de la API y en la coordinación de la entrega de los distintos materiales.
