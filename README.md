Que es este proyecto
aplicacion sencilla para demostrar:
JSON Server como API REST falsa.
CRUD completo de usuarios.
Manejo de roles (admin y user) en el front.
Uso de async/await y Promesas.
Uso de metodos HTTP (GET, POST, PUT, PATCH, DELETE) con explicacion.
Validaciones basicas (nombre, email, rol, email unico).
Busqueda y paginacion en el listado.

Que hace:
Lista usuarios desde la API.
Permite crear y editar usuarios.
Permite eliminar usuarios solo si el rol activo es admin (simulado en el front).
Muestra una seccion explicando los metodos HTTP usados.
Permite buscar por nombre o email, y paginar resultados.

Como lo hace:
JSON Server expone endpoints REST en http://localhost:3000.
El frontend se sirve desde la carpeta public del mismo servidor.
El front usa fetch (Promesas) con async/await para consumir /users.
El rol activo se selecciona con un select y controla la UI.
La busqueda usa q=texto y la paginacion usa _page y _limit.
